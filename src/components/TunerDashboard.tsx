import React, { useState } from 'react';
import { 
  Radio, 
  Tv, 
  Wifi, 
  Zap, 
  Activity, 
  Settings2, 
  Signal, 
  Waves,
  Rss,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TunerMode = 'radio' | 'dtv' | 'fpv' | 'lora' | 'rf';

export const TunerDashboard: React.FC = () => {
  const [mode, setMode] = useState<TunerMode>('radio');
  const [frequency, setFrequency] = useState('98.50');
  const [isScanning, setIsScanning] = useState(false);

  const modes = [
    { id: 'radio', name: 'AM/FM Radio', icon: Radio, color: 'text-blue-500' },
    { id: 'dtv', name: 'Digital TV', icon: Tv, color: 'text-purple-500' },
    { id: 'fpv', name: '5GHz Video', icon: Wifi, color: 'text-emerald-500' },
    { id: 'lora', name: 'LoRa Node', icon: Cpu, color: 'text-orange-500' },
    { id: 'rf', name: 'UHF/VHF', icon: Waves, color: 'text-red-500' },
  ];

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/50 rounded-[2.5rem] border border-white/5 overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">Advanced Tuner Hub</h2>
          <p className="text-sm text-zinc-500">Hardware interface for Radio, DTV, and RF signals</p>
        </div>
        <div className="flex bg-zinc-800 p-1 rounded-2xl border border-white/5">
          {modes.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id as TunerMode)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                mode === m.id ? 'bg-zinc-700 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <m.icon className={`w-4 h-4 ${mode === m.id ? m.color : ''}`} />
              <span className="hidden md:inline">{m.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex p-8 gap-8 overflow-hidden">
        {/* Main Display Area */}
        <div className="flex-1 flex flex-col gap-6">
          <div className="flex-1 bg-black rounded-[2rem] border border-white/5 relative overflow-hidden flex flex-col items-center justify-center">
            {/* Signal Visualization */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/20 to-transparent" />
              <div className="h-full w-full flex items-end justify-around px-10 pb-20">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [20, Math.random() * 100 + 50, 20] }}
                    transition={{ repeat: Infinity, duration: 1 + Math.random(), ease: "easeInOut" }}
                    className="w-2 bg-emerald-500 rounded-t-full"
                  />
                ))}
              </div>
            </div>

            <div className="z-10 text-center">
              <div className="text-6xl font-mono font-bold tracking-tighter mb-2 text-emerald-500">
                {frequency} <span className="text-2xl text-zinc-600">{mode === 'radio' ? 'MHz' : mode === 'fpv' ? 'GHz' : 'kHz'}</span>
              </div>
              <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">Signal Strength: 84%</p>
            </div>

            {/* Scanning Overlay */}
            <AnimatePresence>
              {isScanning && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-20"
                >
                  <Activity className="w-12 h-12 text-emerald-500 animate-pulse mb-4" />
                  <h3 className="text-xl font-bold">Scanning Frequencies...</h3>
                  <p className="text-zinc-500">Optimizing tuner for {mode.toUpperCase()} band</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-4 gap-4">
            <button onClick={handleScan} className="bg-zinc-800 hover:bg-zinc-700 p-6 rounded-3xl border border-white/5 transition-all flex flex-col items-center gap-2">
              <Signal className="w-6 h-6 text-emerald-500" />
              <span className="text-xs font-bold uppercase">Auto Scan</span>
            </button>
            <button className="bg-zinc-800 hover:bg-zinc-700 p-6 rounded-3xl border border-white/5 transition-all flex flex-col items-center gap-2">
              <Rss className="w-6 h-6 text-blue-500" />
              <span className="text-xs font-bold uppercase">Transmitter</span>
            </button>
            <button className="bg-zinc-800 hover:bg-zinc-700 p-6 rounded-3xl border border-white/5 transition-all flex flex-col items-center gap-2">
              <Zap className="w-6 h-6 text-orange-500" />
              <span className="text-xs font-bold uppercase">Boost</span>
            </button>
            <button className="bg-zinc-800 hover:bg-zinc-700 p-6 rounded-3xl border border-white/5 transition-all flex flex-col items-center gap-2">
              <Settings2 className="w-6 h-6 text-zinc-400" />
              <span className="text-xs font-bold uppercase">Config</span>
            </button>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="w-72 flex flex-col gap-6">
          <div className="p-6 bg-zinc-800/50 rounded-3xl border border-white/5">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Band Info
            </h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Protocol</span>
                <span className="font-mono text-zinc-300">{mode === 'lora' ? 'LoRaWAN' : mode === 'fpv' ? 'Analog 5.8G' : 'DVB-T2'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Bandwidth</span>
                <span className="font-mono text-zinc-300">250 kHz</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">SNR</span>
                <span className="font-mono text-zinc-300">12.4 dB</span>
              </div>
            </div>
          </div>

          <div className="flex-1 p-6 bg-zinc-800/50 rounded-3xl border border-white/5 overflow-y-auto custom-scrollbar">
            <h3 className="font-bold mb-4">Presets</h3>
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <button key={i} className="w-full p-3 bg-zinc-900 hover:bg-zinc-700 rounded-xl text-left text-sm transition-all border border-white/5">
                  Preset {i}: <span className="text-emerald-500 font-mono">102.40 MHz</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
