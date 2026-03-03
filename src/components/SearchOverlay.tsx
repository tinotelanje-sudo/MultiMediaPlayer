import React from 'react';
import { Search, Globe, Wifi, File, Play, Download, X, Loader2 } from 'lucide-react';
import { SearchResult } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  results: SearchResult[];
  isSearching: boolean;
  onSelect: (result: SearchResult) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ 
  isOpen, 
  onClose, 
  results, 
  isSearching,
  onSelect 
}) => {
  if (!isOpen) return null;

  const groupedResults = {
    local: results.filter(r => r.source === 'local'),
    network: results.filter(r => r.source === 'network'),
    internet: results.filter(r => r.source === 'internet'),
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-start justify-center pt-24 px-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className="relative w-full max-w-3xl bg-zinc-900 border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[70vh]"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-emerald-500" />
            <h3 className="text-lg font-bold">Search Results</h3>
            {isSearching && <Loader2 className="w-4 h-4 animate-spin text-zinc-500" />}
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <X className="w-5 h-5 text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          {results.length === 0 && !isSearching ? (
            <div className="text-center py-12">
              <p className="text-zinc-500">No results found for your query.</p>
            </div>
          ) : (
            <>
              {/* Local Results */}
              {groupedResults.local.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    <File className="w-3 h-3" />
                    Local Library
                  </div>
                  <div className="space-y-2">
                    {groupedResults.local.map(result => (
                      <ResultItem key={result.id} result={result} onSelect={onSelect} />
                    ))}
                  </div>
                </section>
              )}

              {/* Network Results */}
              {groupedResults.network.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    <Wifi className="w-3 h-3" />
                    Network Devices
                  </div>
                  <div className="space-y-2">
                    {groupedResults.network.map(result => (
                      <ResultItem key={result.id} result={result} onSelect={onSelect} />
                    ))}
                  </div>
                </section>
              )}

              {/* Internet Results */}
              {groupedResults.internet.length > 0 && (
                <section>
                  <div className="flex items-center gap-2 mb-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
                    <Globe className="w-3 h-3" />
                    Internet Files
                  </div>
                  <div className="space-y-2">
                    {groupedResults.internet.map(result => (
                      <ResultItem key={result.id} result={result} onSelect={onSelect} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const ResultItem: React.FC<{ result: SearchResult; onSelect: (r: SearchResult) => void }> = ({ result, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(result)}
      className="group flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-transparent hover:border-emerald-500/30 hover:bg-white/10 transition-all cursor-pointer"
    >
      <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 group-hover:bg-emerald-500 group-hover:text-black transition-colors">
        {result.source === 'internet' ? <Download className="w-5 h-5" /> : <Play className="w-5 h-5" />}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-semibold text-zinc-200 truncate">{result.name}</h4>
        <p className="text-[10px] text-zinc-500 uppercase tracking-wider">
          {result.source} • {result.type}
        </p>
      </div>
      <div className="text-[10px] text-zinc-500 font-mono">
        {result.source === 'local' && result.size > 0 ? `${(result.size / (1024 * 1024)).toFixed(1)} MB` : ''}
      </div>
    </div>
  );
};
