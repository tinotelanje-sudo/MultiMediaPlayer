import React, { useState } from 'react';
import { 
  Bluetooth, 
  Cast, 
  Mic, 
  Speaker, 
  RefreshCw, 
  CheckCircle2, 
  XCircle,
  Smartphone,
  Headphones,
  Monitor
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Device {
  id: string;
  name: string;
  type: 'audio' | 'mic' | 'display';
  status: 'connected' | 'disconnected' | 'pairing';
}

export const ConnectivitySettings: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([
    { id: 'bt-1', name: 'Sony WH-1000XM4', type: 'audio', status: 'connected' },
    { id: 'bt-2', name: 'Blue Yeti Mic', type: 'mic', status: 'disconnected' },
    { id: 'cast-1', name: 'Living Room TV', type: 'display', status: 'disconnected' },
  ]);
  const [isScanning, setIsScanning] = useState(false);

  const scanDevices = () => {
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 2000);
  };

  const toggleConnection = (id: string) => {
    setDevices(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, status: d.status === 'connected' ? 'disconnected' : 'connected' };
      }
      return d;
    }));
  };

  return (
    <div className="flex-1 flex flex-col bg-zinc-900/50 rounded-[2.5rem] border border-white/5 overflow-hidden">
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold mb-1">Connectivity Hub</h2>
          <p className="text-sm text-zinc-500">Manage Bluetooth audio, microphones, and Wi-Fi casting</p>
        </div>
        <button 
          onClick={scanDevices}
          disabled={isScanning}
          className="bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-5 h-5 ${isScanning ? 'animate-spin' : ''}`} />
          {isScanning ? 'Scanning...' : 'Scan for Devices'}
        </button>
      </div>

      <div className="flex-1 p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 overflow-y-auto custom-scrollbar">
        {/* Bluetooth Audio Section */}
        <div className="col-span-full mb-2">
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-400">
            <Bluetooth className="w-5 h-5 text-blue-500" />
            Bluetooth Devices
          </h3>
        </div>
        
        {devices.filter(d => d.type !== 'display').map(device => (
          <motion.div 
            key={device.id}
            layout
            className={`p-6 rounded-3xl border transition-all ${
              device.status === 'connected' 
                ? 'bg-blue-500/5 border-blue-500/20' 
                : 'bg-zinc-800/50 border-white/5'
            }`}
          >
            <div className="flex items-start justify-between mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                device.status === 'connected' ? 'bg-blue-500 text-white' : 'bg-zinc-700 text-zinc-400'
              }`}>
                {device.type === 'audio' ? <Headphones className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                device.status === 'connected' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'
              }`}>
                {device.status}
              </div>
            </div>

            <h4 className="text-lg font-bold mb-1">{device.name}</h4>
            <p className="text-sm text-zinc-500 mb-6">{device.type === 'audio' ? 'Audio Output' : 'Input Source'}</p>

            <button 
              onClick={() => toggleConnection(device.id)}
              className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-semibold ${
                device.status === 'connected' 
                  ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' 
                  : 'bg-white/5 hover:bg-blue-500 hover:text-white'
              }`}
            >
              {device.status === 'connected' ? 'Disconnect' : 'Connect'}
            </button>
          </motion.div>
        ))}

        {/* Wi-Fi Cast Section */}
        <div className="col-span-full mt-8 mb-2">
          <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-400">
            <Cast className="w-5 h-5 text-emerald-500" />
            Wi-Fi Cast & Mirroring
          </h3>
        </div>

        {devices.filter(d => d.type === 'display').map(device => (
          <motion.div 
            key={device.id}
            layout
            className={`p-6 rounded-3xl border transition-all ${
              device.status === 'connected' 
                ? 'bg-emerald-500/5 border-emerald-500/20' 
                : 'bg-zinc-800/50 border-white/5'
            }`}
          >
            <div className="flex items-start justify-between mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                device.status === 'connected' ? 'bg-emerald-500 text-black' : 'bg-zinc-700 text-zinc-400'
              }`}>
                <Monitor className="w-7 h-7" />
              </div>
              <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                device.status === 'connected' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-zinc-800 text-zinc-500'
              }`}>
                {device.status}
              </div>
            </div>

            <h4 className="text-lg font-bold mb-1">{device.name}</h4>
            <p className="text-sm text-zinc-500 mb-6">Smart Display Receiver</p>

            <button 
              onClick={() => toggleConnection(device.id)}
              className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-semibold ${
                device.status === 'connected' 
                  ? 'bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white' 
                  : 'bg-white/5 hover:bg-emerald-500 hover:text-black'
              }`}
            >
              {device.status === 'connected' ? 'Stop Casting' : 'Start Casting'}
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
