import React, { useState, useCallback } from 'react';
import { VideoPlayer } from './components/VideoPlayer';
import { Playlist } from './components/Playlist';
import { DownloadManager } from './components/DownloadManager';
import { TransferDashboard } from './components/TransferDashboard';
import { TunerDashboard } from './components/TunerDashboard';
import { ConnectivitySettings } from './components/ConnectivitySettings';
import { MediaFile, SavedPlaylist } from './types';
import { 
  Layout, 
  Search, 
  Bell, 
  User, 
  Github, 
  X, 
  Globe, 
  Download, 
  Share2, 
  PlayCircle, 
  Clock, 
  Radio, 
  Settings 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { SearchOverlay } from './components/SearchOverlay';
import { SearchResult } from './types';

type Tab = 'player' | 'downloads' | 'transfer' | 'tuner' | 'connectivity';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('player');
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [currentFile, setCurrentFile] = useState<MediaFile | null>(null);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [savedPlaylists, setSavedPlaylists] = useState<SavedPlaylist[]>([]);
  
  // Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);

  // Fetch downloaded files on mount
  React.useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch('/api/download/files');
        if (response.ok) {
          const data = await response.json();
          const newFiles: MediaFile[] = data.map((f: any) => ({
            id: 'dl-' + Math.random().toString(36).substr(2, 9),
            name: f.name,
            url: f.url,
            type: f.type,
            size: f.size
          }));
          setFiles(prev => [...prev, ...newFiles]);
          if (!currentFile && newFiles.length > 0) {
            setCurrentFile(newFiles[0]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch downloaded files:", err);
      }
    };
    fetchFiles();

    // Load saved playlists from localStorage
    const saved = localStorage.getItem('vibestream_playlists');
    if (saved) {
      try {
        setSavedPlaylists(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved playlists:", e);
      }
    }
  }, []);

  const getFileType = (fileName: string, mimeType?: string): MediaFile['type'] => {
    const ext = fileName.split('.').pop()?.toLowerCase() || '';
    
    if (['mp4', 'webm', 'ogg', 'mkv', 'mov', 'avi', 'divx', 'flv', 'wmv'].includes(ext)) return 'video';
    if (['mp3', 'wav', 'aac', 'flac', 'm4a', 'opus'].includes(ext)) return 'audio';
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg', 'tiff'].includes(ext)) return 'image';
    if (['html', 'htm', 'txt', 'pdf', 'doc', 'docx'].includes(ext)) return 'document';
    if (['iso', 'nrg', 'zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'archive';
    if (mimeType?.startsWith('video/')) return 'video';
    if (mimeType?.startsWith('audio/')) return 'audio';
    if (mimeType?.startsWith('image/')) return 'image';
    
    return 'stream';
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setIsSearchOverlayOpen(false);
      return;
    }

    setIsSearching(true);
    setIsSearchOverlayOpen(true);

    try {
      // 1. Local Search
      const localResults: SearchResult[] = files
        .filter(f => f.name.toLowerCase().includes(query.toLowerCase()))
        .map(f => ({ ...f, source: 'local' }));

      // 2. Network Search (Simulated)
      const networkFiles: MediaFile[] = [
        { id: 'net-1', name: 'Family Vacation 2024.mp4', url: 'http://192.168.1.15/media/vacation.mp4', type: 'video', size: 1024 * 1024 * 450 },
        { id: 'net-2', name: 'Meeting Recording.mp3', url: 'http://192.168.1.10/shared/meeting.mp3', type: 'audio', size: 1024 * 1024 * 15 },
      ];
      const networkResults: SearchResult[] = networkFiles
        .filter(f => f.name.toLowerCase().includes(query.toLowerCase()))
        .map(f => ({ ...f, source: 'network' as const }));

      // 3. Internet Search (Gemini API)
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for media files (video or audio) related to "${query}". Provide a list of direct download links or streaming URLs if possible. Format as JSON array of objects with name, url, and type (video/audio).`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        },
      });

      let internetResults: SearchResult[] = [];
      try {
        const data = JSON.parse(response.text || '[]');
        internetResults = data.map((item: any) => ({
          id: 'int-' + Math.random().toString(36).substr(2, 9),
          name: item.name || 'Internet Result',
          url: item.url || '',
          type: item.type === 'audio' ? 'audio' : 'video',
          size: 0,
          source: 'internet'
        }));
      } catch (e) {
        console.error("Failed to parse internet search results:", e);
      }

      // Combine and sort: Local -> Network -> Internet
      setSearchResults([...localResults, ...networkResults, ...internetResults]);
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    if (result.source === 'local') {
      handleSelectFile(result);
    } else if (result.source === 'network') {
      // Simulate adding network file to playlist
      setFiles(prev => [...prev, result]);
      handleSelectFile(result);
    } else if (result.source === 'internet') {
      // Add internet URL to playlist
      const newFile: MediaFile = {
        id: result.id,
        name: result.name,
        url: result.url,
        type: result.type,
        size: 0
      };
      setFiles(prev => [...prev, newFile]);
      handleSelectFile(newFile);
    }
    setIsSearchOverlayOpen(false);
    setSearchQuery('');
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = Array.from(e.target.files || []);
    if (uploadedFiles.length === 0) return;

    const newFiles: MediaFile[] = uploadedFiles.map((file: any) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      url: URL.createObjectURL(file),
      type: getFileType(file.name, file.type),
      size: file.size,
      extension: file.name.split('.').pop()?.toLowerCase()
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
    if (!currentFile && newFiles.length > 0) {
      setCurrentFile(newFiles[0]);
    }
  };

  const handleAddUrl = () => {
    if (!urlInput.trim()) return;
    
    const type = getFileType(urlInput);
    const newFile: MediaFile = {
      id: Math.random().toString(36).substr(2, 9),
      name: urlInput.split('/').pop() || 'Remote Stream',
      url: urlInput,
      type: type,
      size: 0,
    };

    setFiles(prev => [...prev, newFile]);
    if (!currentFile) setCurrentFile(newFile);
    setUrlInput('');
    setIsUrlModalOpen(false);
  };

  const handleSavePlaylist = (name: string) => {
    const newPlaylist: SavedPlaylist = {
      id: 'pl-' + Date.now(),
      name,
      fileIds: files.map(f => f.id),
      createdAt: Date.now()
    };
    
    const updated = [...savedPlaylists, newPlaylist];
    setSavedPlaylists(updated);
    localStorage.setItem('vibestream_playlists', JSON.stringify(updated));
  };

  const handleLoadPlaylist = (playlist: SavedPlaylist) => {
    // In a real app, we'd fetch the actual file data. 
    // For this demo, we'll just keep the existing files that match the IDs
    // or notify that some files might be missing if they were local blobs.
    const playlistFiles = files.filter(f => playlist.fileIds.includes(f.id));
    if (playlistFiles.length > 0) {
      setCurrentFile(playlistFiles[0]);
    } else {
      alert("Note: Local files from saved playlists cannot be restored after refresh. Only remote URLs are persistent.");
    }
  };

  const handleOpenDevice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const liveFile: MediaFile = {
        id: 'device-' + Date.now(),
        name: 'Live Camera Feed',
        url: 'live-stream',
        type: 'video',
        size: 0,
      };
      
      setActiveStream(stream);
      setFiles(prev => [...prev, liveFile]);
      setCurrentFile(liveFile);
    } catch (err) {
      console.error("Error accessing device:", err);
      alert("Could not access camera/microphone. Please check permissions.");
    }
  };

  const handleSelectFile = (file: MediaFile) => {
    if (file.url !== 'live-stream' && activeStream) {
      activeStream.getTracks().forEach(track => track.stop());
      setActiveStream(null);
    }
    setCurrentFile(file);
  };

  const handleRemove = (id: string) => {
    setFiles(prev => {
      const filtered = prev.filter(f => f.id !== id);
      if (currentFile?.id === id) {
        if (activeStream) {
          activeStream.getTracks().forEach(track => track.stop());
          setActiveStream(null);
        }
        setCurrentFile(filtered.length > 0 ? filtered[0] : null);
      }
      return filtered;
    });
  };

  const handleNext = useCallback(() => {
    if (!currentFile || files.length === 0) return;
    const currentIndex = files.findIndex(f => f.id === currentFile.id);
    const nextIndex = (currentIndex + 1) % files.length;
    handleSelectFile(files[nextIndex]);
  }, [files, currentFile, activeStream]);

  const handlePrev = useCallback(() => {
    if (!currentFile || files.length === 0) return;
    const currentIndex = files.findIndex(f => f.id === currentFile.id);
    const prevIndex = (currentIndex - 1 + files.length) % files.length;
    handleSelectFile(files[prevIndex]);
  }, [files, currentFile, activeStream]);

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans max-w-[1920px] mx-auto shadow-2xl">
      {/* Sidebar Navigation */}
      <aside className="w-20 md:w-24 flex flex-col items-center py-6 md:py-8 border-r border-white/5 bg-zinc-900/30 shrink-0">
        <div className="w-12 h-12 md:w-14 md:h-14 bg-emerald-500 rounded-2xl flex items-center justify-center mb-8 md:mb-12 shadow-lg shadow-emerald-500/20">
          <Layout className="w-6 h-6 md:w-7 md:h-7 text-black" />
        </div>
        
        <nav className="flex-1 flex flex-col gap-4 md:gap-6">
          <button 
            onClick={() => setActiveTab('player')}
            className={`p-3 md:p-4 rounded-2xl transition-all ${activeTab === 'player' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
          >
            <PlayCircle className="w-6 h-6 md:w-7 md:h-7" />
          </button>
          <button 
            onClick={() => setActiveTab('downloads')}
            className={`p-3 md:p-4 rounded-2xl transition-all ${activeTab === 'downloads' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
          >
            <Download className="w-6 h-6 md:w-7 md:h-7" />
          </button>
          <button 
            onClick={() => setActiveTab('transfer')}
            className={`p-3 md:p-4 rounded-2xl transition-all ${activeTab === 'transfer' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
          >
            <Share2 className="w-6 h-6 md:w-7 md:h-7" />
          </button>
          <button 
            onClick={() => setActiveTab('tuner')}
            className={`p-3 md:p-4 rounded-2xl transition-all ${activeTab === 'tuner' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
          >
            <Radio className="w-6 h-6 md:w-7 md:h-7" />
          </button>
          <button 
            onClick={() => setActiveTab('connectivity')}
            className={`p-3 md:p-4 rounded-2xl transition-all ${activeTab === 'connectivity' ? 'text-emerald-500 bg-emerald-500/10' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
          >
            <Settings className="w-6 h-6 md:w-7 md:h-7" />
          </button>
        </nav>

        <div className="flex flex-col gap-6">
          <button className="p-4 text-zinc-500 hover:text-zinc-300 hover:bg-white/5 rounded-2xl transition-all">
            <Bell className="w-7 h-7" />
          </button>
          <button className="p-4 text-zinc-500 hover:text-zinc-300 hover:bg-white/5 rounded-2xl transition-all">
            <User className="w-7 h-7" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 md:h-24 flex items-center justify-between px-6 md:px-10 border-b border-white/5">
          <div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">VibeStream</h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
              {activeTab === 'player' ? 'Media Player' : 
               activeTab === 'downloads' ? 'Download Manager' : 
               activeTab === 'transfer' ? 'File Transfer' :
               activeTab === 'tuner' ? 'Advanced Tuner' : 'Connectivity Hub'}
            </p>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6">
            <div className="relative hidden sm:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-4 text-zinc-500" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                placeholder="Search everything..." 
                className="bg-zinc-900 border border-white/5 rounded-full py-2 md:py-3 pl-12 pr-6 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 w-60 lg:w-80 transition-all"
              />
            </div>
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-zinc-800 border border-white/10 overflow-hidden shadow-xl">
              <img src="https://picsum.photos/seed/user/100/100" alt="Avatar" referrerPolicy="no-referrer" />
            </div>
          </div>
        </header>

        {/* Content Section */}
        <div className="flex-1 flex flex-col lg:flex-row p-4 md:p-8 gap-4 md:gap-8 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            {activeTab === 'player' && (
              <motion.div 
                key="player"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex gap-8 min-w-0"
              >
                <div className="flex-1 flex flex-col gap-8 min-w-0">
                  {files.length === 0 ? (
                    <div 
                      className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-[2.5rem] bg-zinc-900/20 hover:bg-zinc-900/40 hover:border-emerald-500/30 transition-all group cursor-pointer"
                      onClick={() => document.getElementById('file-upload-main')?.click()}
                    >
                      <div className="w-24 h-24 bg-emerald-500/10 rounded-3xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                        <PlayCircle className="w-12 h-12 text-emerald-500" />
                      </div>
                      <h3 className="text-2xl font-bold mb-3">Your library is empty</h3>
                      <p className="text-zinc-500 text-center max-w-sm text-lg">
                        Drag and drop your media files here or use the add menu to start your experience.
                      </p>
                      <input 
                        id="file-upload-main"
                        type="file" 
                        className="hidden" 
                        multiple 
                        accept="video/*,audio/*" 
                        onChange={handleUpload} 
                      />
                    </div>
                  ) : (
                    <>
                      <VideoPlayer 
                        file={currentFile} 
                        onNext={handleNext} 
                        onPrev={handlePrev}
                        stream={activeStream}
                      />
                      
                      {currentFile && (
                        <div className="p-8 bg-zinc-900/50 rounded-[2rem] border border-white/5">
                          <div className="flex items-center justify-between mb-4">
                            <h2 className="text-3xl font-bold tracking-tight">{currentFile.name}</h2>
                            <div className="flex items-center gap-3">
                              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-lg text-xs font-bold uppercase tracking-wider">
                                {currentFile.type}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-6 text-sm text-zinc-400">
                            <span className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              Added just now
                            </span>
                            <span className="flex items-center gap-2">
                              <Layout className="w-4 h-4" />
                              {currentFile.url.startsWith('blob:') ? `${(currentFile.size / (1024 * 1024)).toFixed(2)} MB` : currentFile.url === 'live-stream' ? 'Live Feed' : 'Remote Stream'}
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <Playlist 
                  files={files} 
                  currentFileId={currentFile?.id || null}
                  onSelect={handleSelectFile}
                  onRemove={handleRemove}
                  onUpload={handleUpload}
                  onAddUrl={() => setIsUrlModalOpen(true)}
                  onOpenDevice={handleOpenDevice}
                  onSavePlaylist={handleSavePlaylist}
                  savedPlaylists={savedPlaylists}
                  onLoadPlaylist={handleLoadPlaylist}
                />
              </motion.div>
            )}

            {activeTab === 'downloads' && (
              <motion.div 
                key="downloads"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex"
              >
                <DownloadManager />
              </motion.div>
            )}

            {activeTab === 'transfer' && (
              <motion.div 
                key="transfer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex"
              >
                <TransferDashboard />
              </motion.div>
            )}

            {activeTab === 'tuner' && (
              <motion.div 
                key="tuner"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex"
              >
                <TunerDashboard />
              </motion.div>
            )}

            {activeTab === 'connectivity' && (
              <motion.div 
                key="connectivity"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex"
              >
                <ConnectivitySettings />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Search Overlay */}
      <SearchOverlay 
        isOpen={isSearchOverlayOpen}
        onClose={() => setIsSearchOverlayOpen(false)}
        results={searchResults}
        isSearching={isSearching}
        onSelect={handleSelectSearchResult}
      />

      {/* URL Modal */}
      <AnimatePresence>
        {isUrlModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-[100] p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsUrlModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-xl bg-zinc-900 border border-white/10 rounded-[2.5rem] p-10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                    <Globe className="w-7 h-7 text-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Add Media URL</h3>
                    <p className="text-sm text-zinc-500">Stream directly from the web</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsUrlModalOpen(false)}
                  className="p-3 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-zinc-500" />
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-400 ml-2">Direct Link</label>
                  <input 
                    type="text" 
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/video.mp4"
                    className="w-full bg-zinc-800 border border-white/5 rounded-2xl py-5 px-8 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-lg"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
                  />
                </div>
                <button 
                  onClick={handleAddUrl}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-5 rounded-2xl transition-all transform hover:scale-[1.02] active:scale-[0.98] text-lg shadow-lg shadow-emerald-500/20"
                >
                  Add to Playlist
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
