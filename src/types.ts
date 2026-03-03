export interface MediaFile {
  id: string;
  name: string;
  url: string;
  type: 'video' | 'audio' | 'image' | 'document' | 'archive' | 'stream';
  size: number;
  duration?: number;
  thumbnail?: string;
  extension?: string;
}

export interface SavedPlaylist {
  id: string;
  name: string;
  fileIds: string[];
  createdAt: number;
}

export interface PlayerState {
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  isMuted: boolean;
  playbackRate: number;
}

export interface SearchResult extends MediaFile {
  source: 'local' | 'network' | 'internet';
}
