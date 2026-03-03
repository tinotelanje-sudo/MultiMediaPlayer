# VibeStream: Portable Multimedia System Design

## 1. System Architecture Overview

VibeStream is designed as a modular, lightweight application consisting of four primary layers:

### A. Media Engine (Core)
- **Responsibility**: Decoding and rendering audio/video streams.
- **Components**: 
  - `PlaybackController`: Manages state (play, pause, stop, seek).
  - `PlaylistManager`: Handles shuffle, repeat, and queue logic.
  - `Equalizer`: DSP module for frequency adjustment.

### B. Download Manager
- **Responsibility**: Fetching media from external sources.
- **Components**:
  - `SourceAdapter`: Pluggable modules for YouTube, SoundCloud, etc.
  - `DownloadQueue`: Manages concurrent tasks and persistence.
  - `ProgressTracker`: Real-time status updates to UI.

### C. P2P Transfer Module
- **Responsibility**: Local network file sharing.
- **Components**:
  - `DiscoveryService`: Uses mDNS (Zeroconf) for peer detection.
  - `TransferServer/Client`: High-speed socket-based data streaming.
  - `EncryptionLayer`: Optional AES-256 for secure transfers.

### D. User Interface
- **Responsibility**: Modern, responsive user interaction.
- **Components**:
  - `Dashboard`: Unified view for all modules.
  - `ThemeEngine`: Dark/Light mode management.

---

## 2. Key Function Pseudocode (Python Prototype)

### Media Playback (using python-vlc)
```python
import vlc

class MediaPlayer:
    def __init__(self):
        self.instance = vlc.Instance()
        self.player = self.instance.media_player_new()
        self.is_playing = False

    def play(self, file_path):
        media = self.instance.media_new(file_path)
        self.player.set_media(media)
        self.player.play()
        self.is_playing = True

    def toggle_pause(self):
        self.player.pause()
        self.is_playing = not self.is_playing

    def set_volume(self, volume):
        self.player.audio_set_volume(volume)
```

### Download Handling (using pytube)
```python
from pytube import YouTube

def download_video(url, output_path, progress_callback):
    yt = YouTube(url, on_progress_callback=progress_callback)
    stream = yt.streams.filter(progressive=True, file_extension='mp4').first()
    stream.download(output_path)
```

### Wi-Fi File Transfer (Send/Receive)
```python
import socket
from zeroconf import ServiceInfo, Zeroconf

def start_discovery(name, port):
    desc = {'path': '/~transfer'}
    info = ServiceInfo("_transfer._tcp.local.", f"{name}._transfer._tcp.local.",
                       addresses=[socket.inet_aton("127.0.0.1")], port=port, properties=desc)
    zeroconf = Zeroconf()
    zeroconf.register_service(info)
    return zeroconf

def send_file(target_ip, port, file_path):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.connect((target_ip, port))
        with open(file_path, 'rb') as f:
            s.sendall(f.read())
```

---

## 3. Performance & Security Best Practices

1. **Performance**:
   - Use **Chunked Streaming** for file transfers to minimize memory usage.
   - Implement **Asynchronous I/O** for downloads to keep the UI responsive.
   - Cache thumbnails and metadata locally using a lightweight DB (SQLite).

2. **Security**:
   - Validate all incoming file paths during transfer to prevent **Path Traversal** attacks.
   - Use **TLS/SSL** for P2P connections if transferring sensitive data.
   - Sanitize URLs before passing them to download engines.

---

## 4. Portability Note
To bundle this into a single `.exe`:
- Use **PyInstaller** with the `--onefile` and `--windowed` flags.
- Ensure VLC binaries are bundled or use a fallback like `ffpyplayer`.
