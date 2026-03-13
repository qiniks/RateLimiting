'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Send } from 'lucide-react';

export default function FixedWindowCounter() {
  const limit = 5;
  const windowSizeMs = 5000; // 5 seconds
  
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [windows, setWindows] = useState<Record<number, number>>({});
  const [logs, setLogs] = useState<{ id: number; status: 'accepted' | 'dropped'; time: number }[]>([]);
  const reqIdRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 100);
    return () => clearInterval(interval);
  }, []);

  const currentWindowStart = Math.floor(currentTime / windowSizeMs) * windowSizeMs;
  const currentCount = windows[currentWindowStart] || 0;
  const progress = ((currentTime - currentWindowStart) / windowSizeMs) * 100;

  const sendRequest = useCallback(() => {
    reqIdRef.current += 1;
    const id = reqIdRef.current;
    const now = Date.now();
    const windowStart = Math.floor(now / windowSizeMs) * windowSizeMs;
    
    setWindows(prev => {
      const count = prev[windowStart] || 0;
      if (count < limit) {
        setLogs(l => [...l.slice(-9), { id, status: 'accepted', time: now }]);
        return { ...prev, [windowStart]: count + 1 };
      } else {
        setLogs(l => [...l.slice(-9), { id, status: 'dropped', time: now }]);
        return prev;
      }
    });
  }, [limit, windowSizeMs]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-3">Fixed Window Counter</h2>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">
          Time is divided into fixed windows. Each window has a counter. 
          If the counter exceeds the limit, requests are dropped until the next window starts.
          This can cause bursts of traffic at the edges of windows.
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={() => { setWindows({}); setLogs([]); reqIdRef.current = 0; }} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="flex flex-col items-center gap-8 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
          
          {/* Window Visualization */}
          <div className="w-full bg-zinc-950 rounded-xl p-6 border border-zinc-800 relative overflow-hidden shadow-inner">
            <div className="flex justify-between text-sm font-mono text-zinc-400 mb-6">
              <span>Limit: {limit} req / 5s</span>
              <span>Count: <span className={currentCount >= limit ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{currentCount}</span></span>
            </div>
            
            {/* Counter blocks */}
            <div className="flex gap-2 h-16 mb-8 relative">
              {Array.from({ length: limit }).map((_, i) => (
                <div 
                  key={i} 
                  className={`flex-1 rounded-md transition-colors duration-300 ${
                    i < currentCount ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-zinc-800/50'
                  }`}
                />
              ))}
              {currentCount > limit && (
                 <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center border border-red-500/50 rounded-xl backdrop-blur-sm">
                    <span className="text-red-500 font-bold bg-zinc-950 px-4 py-2 rounded-lg shadow-lg">LIMIT EXCEEDED</span>
                 </div>
              )}
            </div>

            {/* Progress bar for current window */}
            <div className="h-3 bg-zinc-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-100 ease-linear shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono text-zinc-500 mt-3">
              <span>Window Start</span>
              <span>Resets in {((windowSizeMs - (currentTime - currentWindowStart)) / 1000).toFixed(1)}s</span>
            </div>
          </div>

          <button
            onClick={sendRequest}
            className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-indigo-900/20 w-full justify-center"
          >
            <Send size={20} /> Send Request
          </button>
        </div>

        <div className="bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800 flex flex-col">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            Request Log
          </h3>
          <div className="space-y-3 font-mono text-sm flex-1">
            <AnimatePresence mode="popLayout">
              {logs.map((log, i) => (
                <motion.div
                  key={`${log.id}-${i}`}
                  layout
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  className={`p-4 rounded-xl flex justify-between items-center ${
                    log.status === 'accepted' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  <span className="font-medium">Request #{log.id}</span>
                  <span className="uppercase text-xs font-bold tracking-wider px-2 py-1 rounded-md bg-black/20">
                    {log.status}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
            {logs.length === 0 && (
              <div className="h-full flex items-center justify-center text-zinc-600 italic">
                Waiting for requests...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
