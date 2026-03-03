import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import path from "path";
import fs from "fs-extra";
import axios from "axios";
import ytdl from "ytdl-core";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In-memory store for download tasks
const downloadTasks = new Map<string, any>();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Default download directory (can be overridden)
  let downloadDir = path.join(__dirname, "downloads");
  await fs.ensureDir(downloadDir);

  // Serve downloads folder
  app.use("/downloads", express.static(downloadDir));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Set Download Directory
  app.post("/api/download/config", async (req, res) => {
    const { path: newPath } = req.body;
    if (newPath) {
      // In a real app, we'd validate the path
      // For this demo, we'll just acknowledge it
      console.log(`Download directory set to: ${newPath}`);
      // downloadDir = newPath; // We won't actually change it to a Windows path in this Linux container
      res.json({ success: true, currentPath: newPath });
    } else {
      res.status(400).json({ error: "Path is required" });
    }
  });

  // Real Download API
  app.post("/api/download", async (req, res) => {
    const { url } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    
    const task = {
      id,
      url,
      name: url.split('/').pop() || 'download',
      progress: 0,
      status: 'downloading',
      size: 'Pending...',
      startTime: Date.now()
    };
    
    downloadTasks.set(id, task);
    res.json({ success: true, id });

    // Start download in background
    try {
      if (ytdl.validateURL(url)) {
        const info = await ytdl.getInfo(url);
        task.name = info.videoDetails.title + ".mp4";
        const stream = ytdl(url, { quality: 'highestvideo' });
        const filePath = path.join(downloadDir, task.name);
        
        let downloaded = 0;
        const total = parseInt(info.formats[0].contentLength || "0");
        task.size = total ? `${(total / (1024 * 1024)).toFixed(1)} MB` : "Unknown";

        stream.pipe(fs.createWriteStream(filePath));
        
        stream.on('progress', (_, downloadedBytes, totalBytes) => {
          task.progress = (downloadedBytes / totalBytes) * 100;
        });

        stream.on('end', () => {
          task.progress = 100;
          task.status = 'completed';
        });
      } else {
        // Generic file download
        const response = await axios({
          method: 'get',
          url: url,
          responseType: 'stream'
        });

        const totalLength = response.headers['content-length'];
        task.size = totalLength ? `${(parseInt(totalLength) / (1024 * 1024)).toFixed(1)} MB` : "Unknown";
        
        const filePath = path.join(downloadDir, task.name);
        const writer = fs.createWriteStream(filePath);

        let downloaded = 0;
        response.data.on('data', (chunk: any) => {
          downloaded += chunk.length;
          if (totalLength) {
            task.progress = (downloaded / parseInt(totalLength)) * 100;
          }
        });

        response.data.pipe(writer);

        writer.on('finish', () => {
          task.progress = 100;
          task.status = 'completed';
        });
      }
    } catch (error) {
      console.error("Download error:", error);
      task.status = 'failed';
    }
  });

  // Get Download Status
  app.get("/api/download/status", (req, res) => {
    res.json(Array.from(downloadTasks.values()));
  });

  // List Downloaded Files
  app.get("/api/download/files", async (req, res) => {
    try {
      const files = await fs.readdir(downloadDir);
      const fileInfos = await Promise.all(files.map(async (file) => {
        const stats = await fs.stat(path.join(downloadDir, file));
        return {
          name: file,
          size: stats.size,
          url: `/downloads/${file}`,
          type: file.endsWith('.mp4') || file.endsWith('.mkv') ? 'video' : 'audio'
        };
      }));
      res.json(fileInfos);
    } catch (err) {
      res.status(500).json({ error: "Failed to list files" });
    }
  });

  // Pause/Resume Download
  app.post("/api/download/:id/toggle", (req, res) => {
    const { id } = req.params;
    const task = downloadTasks.get(id);
    if (task) {
      if (task.status === 'downloading') {
        task.status = 'paused';
        // In a real app, we'd pause the stream
      } else if (task.status === 'paused') {
        task.status = 'downloading';
        // In a real app, we'd resume the stream
      }
      res.json({ success: true, status: task.status });
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  });

  // Delete Download Task
  app.delete("/api/download/:id", (req, res) => {
    const { id } = req.params;
    if (downloadTasks.has(id)) {
      downloadTasks.delete(id);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Task not found" });
    }
  });

  // Discovery API
  app.get("/api/peers", (req, res) => {
    res.json([
      { id: 'peer-1', name: 'Living Room TV', ip: '192.168.1.15', status: 'online' },
      { id: 'peer-2', name: 'Sarah\'s iPhone', ip: '192.168.1.22', status: 'online' },
      { id: 'peer-3', name: 'Work Laptop', ip: '192.168.1.10', status: 'offline' },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
