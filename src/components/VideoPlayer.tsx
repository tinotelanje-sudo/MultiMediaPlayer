import React, { useRef, useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize,
  Settings,
  MoreVertical,
  Repeat,
  Shuffle,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  PlayCircle,
  Archive
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MediaFile, PlayerState } from '../types';

interface VideoPlayerProps {
  file: MediaFile | null;
  onNext: () => void;
  onPrev: () => void;
  stream?: MediaStream | null;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ file, onNext, onPrev, stream }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<PlayerState>({
    isPlaying: false,
    volume: 1,
    currentTime: 0,
    duration: 0,
    isMuted: false,
    playbackRate: 1,
  });
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = state.volume;
    }
  }, [state.volume]);

  useEffect(() => {
    if (file && videoRef.current) {
      if (file.url === 'live-stream' && stream) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => setState(s => ({ ...s, isPlaying: false })));
        setState(s => ({ ...s, isPlaying: true }));
      } else {
        videoRef.current.srcObject = null;
        videoRef.current.load();
        if (state.isPlaying) {
          videoRef.current.play().catch(() => setState(s => ({ ...s, isPlaying: false })));
        }
      }
    }
  }, [file, stream]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (state.isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setState(s => ({ ...s, isPlaying: !s.isPlaying }));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setState(s => ({ ...s, currentTime: videoRef.current!.currentTime }));
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setState(s => ({ ...s, duration: videoRef.current!.duration }));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setState(s => ({ ...s, currentTime: time }));
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setState(s => ({ ...s, volume: vol, isMuted: vol === 0 }));
  };

  const toggleMute = () => {
    setState(s => ({ ...s, isMuted: !s.isMuted }));
    if (videoRef.current) {
      videoRef.current.muted = !state.isMuted;
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.parentElement?.requestFullscreen();
      }
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (state.isPlaying) setShowControls(false);
    }, 3000);
  };

  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-900 rounded-2xl border border-white/5">
        <div className="text-center">
          <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <PlayCircle className="w-8 h-8 text-zinc-500" />
          </div>
          <p className="text-zinc-400">Select a file to start playing</p>
        </div>
      </div>
    );
  }

  if (file.type === 'image') {
    return (
      <div className="relative flex-1 bg-zinc-900 rounded-2xl overflow-hidden group border border-white/5 flex items-center justify-center">
        <img 
          src={file.url} 
          alt={file.name} 
          className="max-w-full max-h-full object-contain"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-6 right-6">
          <div className="bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10 flex items-center gap-3">
            <ImageIcon className="w-5 h-5 text-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-widest">{file.extension || 'Image'}</span>
          </div>
        </div>
      </div>
    );
  }

  if (file.type === 'document' || file.type === 'archive') {
    return (
      <div className="relative flex-1 bg-zinc-900 rounded-2xl overflow-hidden group border border-white/5 flex flex-col items-center justify-center p-12 text-center">
        <div className="w-32 h-32 bg-emerald-500/10 rounded-[2.5rem] flex items-center justify-center mb-8">
          {file.type === 'document' ? <FileText className="w-12 h-12 text-emerald-500" /> : <Archive className="w-12 h-12 text-emerald-500" />}
        </div>
        <h3 className="text-2xl font-bold mb-4">{file.name}</h3>
        <p className="text-zinc-500 mb-8 max-w-md">
          This file type ({file.extension?.toUpperCase()}) cannot be previewed directly. 
          Please download or open it in a new tab.
        </p>
        <a 
          href={file.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-emerald-500 text-black px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-emerald-400 transition-all"
        >
          <ExternalLink className="w-5 h-5" />
          Open File
        </a>
      </div>
    );
  }

  return (
    <div 
      className="relative flex-1 bg-black rounded-2xl overflow-hidden group border border-white/5"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => state.isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={file.url}
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={onNext}
        onClick={togglePlay}
      />

      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-transparent to-transparent p-6"
          >
            {/* Progress Bar */}
            <div className="mb-4 group/progress relative">
              <input
                type="range"
                min="0"
                max={state.duration || 0}
                value={state.currentTime}
                onChange={handleSeek}
                className="w-full h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:h-2 transition-all"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={onPrev} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <SkipBack className="w-5 h-5" />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-12 h-12 bg-emerald-500 hover:bg-emerald-400 text-black rounded-full flex items-center justify-center transition-all transform hover:scale-105"
                >
                  {state.isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
                </button>
                <button onClick={onNext} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <SkipForward className="w-5 h-5" />
                </button>
                <div className="text-sm font-mono text-zinc-300 ml-2">
                  {formatTime(state.currentTime)} / {formatTime(state.duration)}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 group/volume">
                  <button onClick={toggleMute} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    {state.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={state.isMuted ? 0 : state.volume}
                    onChange={handleVolumeChange}
                    className="w-0 group-hover/volume:w-24 h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer accent-white transition-all overflow-hidden"
                  />
                </div>
                <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
                <button onClick={toggleFullscreen} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <Maximize className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
