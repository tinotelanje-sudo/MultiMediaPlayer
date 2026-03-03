import React, { useState, useEffect } from 'react';
import { Download, Play, Pause, X, CheckCircle2, Clock, Folder, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DownloadTask {
  id: string;
  name: string;
  progress: number;
  status: 'downloading' | 'completed' | 'paused' | 'failed';
  size: string;
}

export const DownloadManager: React.FC = () => {
  const [url, setUrl] = useState('');
  const [tasks, setTasks] = useState<DownloadTask[]>([]);
  const [downloadPath, setDownloadPath] = useState('C:\\Users\\Razif\\Videos\\phd\\New folder');
  const [showSettings, setShowSettings] = useState(false);

  // Poll for download status
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/download/status');
        if (response.ok) {
          const data = await response.json();
          setTasks(data);
        }
      } catch (err) {
        console.error("Failed to fetch download status:", err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // Set initial config
  useEffect(() => {
    fetch('/api/download/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: downloadPath })
    });
  }, []);

  const handleDownload = async () => {
    if (!url) return;
    
    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      if (response.ok) {
        setUrl('');
        // Status will be updated by the polling effect
      }
    } catch (err) {
      console.error("Download request failed:", err);
    }
  };

  const updatePath = async () => {
    try {
      await fetch('/api/download/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: downloadPath })
      });
      setShowSettings(false);
    } catch (err) {
      console.error("Failed to update path:", err);
    }
  };

  const toggleTask = async (id: string) => {
    try {
      await fetch(`/api/download/${id}/toggle`, { method: 'POST' });
    } catch (err) {
      console.error("Failed to toggle task:", err);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/download/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error("Failed to delete task:", err);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden">
      <div className="p-8 border-b border-white/5">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Download Manager</h2>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-white/5 rounded-xl transition-all text-zinc-500 hover:text-zinc-300"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className="p-6 bg-zinc-800/50 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  <Folder className="w-4 h-4" />
                  Download Location
                </div>
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={downloadPath}
                    onChange={(e) => setDownloadPath(e.target.value)}
                    className="flex-1 bg-zinc-900 border border-white/5 rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <button 
                    onClick={updatePath}
                    className="bg-zinc-700 hover:bg-zinc-600 px-4 rounded-xl text-sm font-bold transition-all"
                  >
                    Save
                  </button>
                </div>
                <p className="text-[10px] text-zinc-500 italic">Note: In this preview environment, files are saved to the project's /downloads folder.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-4">
          <input 
            type="text" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste media link here (YouTube, SoundCloud, etc.)"
            className="flex-1 bg-zinc-800 border border-white/5 rounded-2xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            onKeyDown={(e) => e.key === 'Enter' && handleDownload()}
          />
          <button 
            onClick={handleDownload}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 rounded-2xl flex items-center gap-2 transition-all transform hover:scale-[1.02]"
          >
            <Download className="w-5 h-5" />
            Download
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar">
        <AnimatePresence>
          {tasks.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Download className="w-8 h-8 text-zinc-500" />
              </div>
              <p className="text-zinc-500">No active downloads</p>
            </div>
          ) : (
            tasks.map(task => (
              <motion.div 
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-zinc-800/50 border border-white/5 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      task.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500' : 
                      task.status === 'failed' ? 'bg-red-500/10 text-red-500' : 'bg-zinc-700 text-zinc-400'
                    }`}>
                      {task.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : 
                       task.status === 'failed' ? <X className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-200 truncate max-w-[300px]">{task.name}</h4>
                      <p className="text-[10px] text-zinc-500">{task.size} • {task.status}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className="p-2 hover:bg-white/5 rounded-lg transition-colors"
                    >
                      {task.status === 'downloading' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="p-2 hover:bg-red-500/10 text-zinc-500 hover:text-red-500 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="relative h-2 bg-zinc-700 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${task.progress}%` }}
                    className={`absolute inset-y-0 left-0 ${task.status === 'failed' ? 'bg-red-500' : 'bg-emerald-500'}`}
                  />
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
