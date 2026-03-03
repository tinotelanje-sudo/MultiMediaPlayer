import React, { useState, useRef, useEffect } from 'react';
import { Music, Video, Trash2, Plus, File, Folder, Globe, Camera, ChevronDown, Save, Image as ImageIcon, Archive, FileText, PlayCircle } from 'lucide-react';
import { MediaFile, SavedPlaylist } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PlaylistProps {
  files: MediaFile[];
  currentFileId: string | null;
  onSelect: (file: MediaFile) => void;
  onRemove: (id: string) => void;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAddUrl: () => void;
  onOpenDevice: () => void;
  onSavePlaylist: (name: string) => void;
  savedPlaylists: SavedPlaylist[];
  onLoadPlaylist: (playlist: SavedPlaylist) => void;
}

export const Playlist: React.FC<PlaylistProps> = ({ 
  files, 
  currentFileId, 
  onSelect, 
  onRemove, 
  onUpload,
  onAddUrl,
  onOpenDevice,
  onSavePlaylist,
  savedPlaylists,
  onLoadPlaylist
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [playlistName, setPlaylistName] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);

  const getFileIcon = (type: MediaFile['type']) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5" />;
      case 'audio': return <Music className="w-5 h-5" />;
      case 'image': return <ImageIcon className="w-5 h-5" />;
      case 'document': return <FileText className="w-5 h-5" />;
      case 'archive': return <Archive className="w-5 h-5" />;
      case 'stream': return <PlayCircle className="w-5 h-5" />;
      default: return <File className="w-5 h-5" />;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="w-full lg:w-80 flex flex-col bg-zinc-900/50 border-t lg:border-t-0 lg:border-l border-white/5 h-full min-h-[400px] lg:min-h-0">
      <div className="p-4 md:p-6 border-b border-white/5 flex items-center justify-between relative">
        <div className="flex flex-col">
          <h2 className="font-semibold text-lg">Playlist</h2>
          <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{files.length} items</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsSaveModalOpen(true)}
            disabled={files.length === 0}
            className="p-2 rounded-full bg-white/5 text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-500 transition-all disabled:opacity-30"
            title="Save Playlist"
          >
            <Save className="w-5 h-5" />
          </button>

          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-2 rounded-full transition-all flex items-center gap-1 ${
                isMenuOpen ? 'bg-emerald-500 text-black' : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
              }`}
            >
              <Plus className="w-5 h-5" />
              <ChevronDown className={`w-4 h-4 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="absolute right-0 mt-2 w-56 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="p-1">
                    <div className="px-3 py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5 mb-1">Add Media</div>
                    <label className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white rounded-lg cursor-pointer transition-colors">
                      <File className="w-4 h-4" />
                      <span>Add File</span>
                      <input type="file" className="hidden" multiple accept="*/*" onChange={(e) => { onUpload(e); setIsMenuOpen(false); }} />
                    </label>
                    
                    <label className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white rounded-lg cursor-pointer transition-colors">
                      <Folder className="w-4 h-4" />
                      <span>Add Directory</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        multiple 
                        // @ts-ignore
                        webkitdirectory="" 
                        directory="" 
                        onChange={(e) => { onUpload(e); setIsMenuOpen(false); }} 
                      />
                    </label>

                    <button 
                      onClick={() => { onAddUrl(); setIsMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 hover:bg-white/5 hover:text-white rounded-lg transition-colors"
                    >
                      <Globe className="w-4 h-4" />
                      <span>Add URL / Stream</span>
                    </button>

                    {savedPlaylists.length > 0 && (
                      <>
                        <div className="px-3 py-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-white/5 my-1">Saved Playlists</div>
                        <div className="max-h-40 overflow-y-auto custom-scrollbar">
                          {savedPlaylists.map(pl => (
                            <button 
                              key={pl.id}
                              onClick={() => { onLoadPlaylist(pl); setIsMenuOpen(false); }}
                              className="w-full flex items-center justify-between px-3 py-2 text-xs text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-lg transition-colors"
                            >
                              <span className="truncate">{pl.name}</span>
                              <span className="text-[10px] opacity-50">{pl.fileIds.length}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
        {files.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-zinc-500 text-sm">Playlist is empty</p>
          </div>
        ) : (
          files.map((file, index) => (
            <motion.div
              layout
              key={file.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`group flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${
                currentFileId === file.id 
                  ? 'bg-emerald-500/10 border border-emerald-500/20' 
                  : 'hover:bg-white/5 border border-transparent'
              }`}
              onClick={() => onSelect(file)}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                currentFileId === file.id ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-400'
              }`}>
                {getFileIcon(file.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={`text-xs font-medium truncate ${currentFileId === file.id ? 'text-emerald-500' : 'text-zinc-200'}`}>
                  {file.name}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
                    {file.type}
                  </p>
                  <span className="w-1 h-1 rounded-full bg-zinc-700" />
                  <p className="text-[10px] text-zinc-500">
                    {file.url.startsWith('blob:') ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : 'Remote'}
                  </p>
                </div>
              </div>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(file.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 text-zinc-500 hover:text-red-500 rounded-lg transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </div>

      {/* Save Playlist Modal */}
      <AnimatePresence>
        {isSaveModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSaveModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-2">Save Playlist</h3>
              <p className="text-sm text-zinc-500 mb-6">Enter a name for your current playlist to save it for later.</p>
              
              <input 
                type="text" 
                value={playlistName}
                onChange={(e) => setPlaylistName(e.target.value)}
                placeholder="My Awesome Mix..."
                className="w-full bg-zinc-800 border border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 mb-6"
                autoFocus
              />

              <div className="flex gap-3">
                <button 
                  onClick={() => setIsSaveModalOpen(false)}
                  className="flex-1 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all font-semibold"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    if (playlistName.trim()) {
                      onSavePlaylist(playlistName);
                      setIsSaveModalOpen(false);
                      setPlaylistName('');
                    }
                  }}
                  disabled={!playlistName.trim()}
                  className="flex-1 px-6 py-3 rounded-xl bg-emerald-500 text-black hover:bg-emerald-400 transition-all font-semibold disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
