import React, { useState, useEffect } from 'react';
import { Wifi, Share2, Smartphone, Laptop, Monitor, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Peer {
  id: string;
  name: string;
  ip: string;
  status: 'online' | 'offline';
}

export const TransferDashboard: React.FC = () => {
  const [peers, setPeers] = useState<Peer[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [transferring, setTransferring] = useState<string | null>(null);

  const scanPeers = () => {
    setIsScanning(true);
    // Simulate API call
    setTimeout(() => {
      setPeers([
        { id: 'peer-1', name: 'Living Room TV', ip: '192.168.1.15', status: 'online' },
        { id: 'peer-2', name: 'Sarah\'s iPhone', ip: '192.168.1.22', status: 'online' },
        { id: 'peer-3', name: 'Work Laptop', ip: '192.168.1.10', status: 'offline' },
      ]);
      setIsScanning(false);
    }, 2000);
  };

  useEffect(() => {
    scanPeers();
  }, []);

  const handleTransfer = (peerId: string) => {
    setTransferring(peerId);
    setTimeout(() => {
      setTransferring(null);
      alert("Transfer completed successfully!");
    }, 3000);
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/50 rounded-3xl border border-white/5 overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">Wi-Fi File Transfer</h2>
          <p className="text-sm text-zinc-500">Share media with nearby devices on your local network</p>
        </div>
        <button 
          onClick={scanPeers}
          disabled={isScanning}
          className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 px-6 py-3 rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50"
        >
          {isScanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wifi className="w-5 h-5" />}
          {isScanning ? 'Scanning...' : 'Scan for Devices'}
        </button>
      </div>

      <div className="flex-1 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto custom-scrollbar">
        <AnimatePresence>
          {peers.map(peer => (
            <motion.div 
              key={peer.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`relative p-6 rounded-3xl border transition-all ${
                peer.status === 'online' 
                  ? 'bg-zinc-800/50 border-white/5 hover:border-emerald-500/30' 
                  : 'bg-zinc-900/30 border-transparent opacity-50 grayscale'
              }`}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center">
                  {peer.name.includes('TV') ? <Monitor className="w-7 h-7" /> : 
                   peer.name.includes('iPhone') ? <Smartphone className="w-7 h-7" /> : 
                   <Laptop className="w-7 h-7" />}
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  peer.status === 'online' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'
                }`}>
                  {peer.status}
                </div>
              </div>

              <h4 className="text-lg font-bold mb-1">{peer.name}</h4>
              <p className="text-sm text-zinc-500 mb-6 font-mono">{peer.ip}</p>

              <button 
                onClick={() => handleTransfer(peer.id)}
                disabled={peer.status === 'offline' || transferring === peer.id}
                className="w-full bg-white/5 hover:bg-emerald-500 hover:text-black py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-semibold disabled:opacity-50"
              >
                {transferring === peer.id ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" />
                    Send Files
                  </>
                )}
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="p-8 bg-emerald-500/5 border-t border-emerald-500/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h5 className="font-bold">Auto-Discovery Active</h5>
            <p className="text-xs text-zinc-400">Your device is visible as "VibeStream-User" on the local network.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
