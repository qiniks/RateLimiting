'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Send } from 'lucide-react';

export default function SlidingWindowLog() {
  const limit = 5;
  const windowSizeMs = 5000; // 5 seconds
  
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [log, setLog] = useState<number[]>([]);
  const [uiLogs, setUiLogs] = useState<{ id: number; status: 'accepted' | 'dropped'; time: number }[]>([]);
  const reqIdRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const activeLog = log.filter(t => currentTime - t <= windowSizeMs);
  const currentCount = activeLog.length;

  const sendRequest = useCallback(() => {
    reqIdRef.current += 1;
    const id = reqIdRef.current;
    const now = Date.now();
    
    setLog(prev => {
      const validLogs = prev.filter(t => now - t <= windowSizeMs);
      if (validLogs.length < limit) {
        setUiLogs(l => [...l.slice(-9), { id, status: 'accepted', time: now }]);
        return [...validLogs, now];
      } else {
        setUiLogs(l => [...l.slice(-9), { id, status: 'dropped', time: now }]);
        return validLogs;
      }
    });
  }, [limit, windowSizeMs]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-3">Sliding Window Log</h2>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">
          Keeps a log of request timestamps. When a request arrives, outdated timestamps are removed.
          If the remaining log size exceeds the limit, the request is dropped. Very accurate but memory intensive.
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={() => { setLog([]); setUiLogs([]); reqIdRef.current = 0; }} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="flex flex-col items-center gap-8 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
          
          {/* Timeline Visualization */}
          <div className="w-full bg-zinc-950 rounded-xl p-6 border border-zinc-800 relative shadow-inner">
            <div className="flex justify-between text-sm font-mono text-zinc-400 mb-8">
              <span>Limit: {limit} req / 5s</span>
              <span>Active Count: <span className={currentCount >= limit ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{currentCount}</span></span>
            </div>
            
            {/* Timeline track */}
            <div className="relative h-16 bg-zinc-900 rounded-lg border border-zinc-800 overflow-hidden">
              {/* Sliding window highlight */}
              <div className="absolute top-0 bottom-0 right-0 bg-indigo-500/10 border-l border-indigo-500/30 w-full" />
              
              {/* Request dots */}
              {log.map((t, i) => {
                const age = currentTime - t;
                const isOutdated = age > windowSizeMs;
                // Timeline represents 10 seconds total
                const timelineDuration = 10000;
                const rightOffset = (age / timelineDuration) * 100;
                
                if (rightOffset > 100) return null;

                return (
                  <div
                    key={i}
                    className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full transition-colors duration-300 ${
                      isOutdated ? 'bg-zinc-700' : 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.6)]'
                    }`}
                    style={{ right: `${rightOffset}%` }}
                  />
                );
              })}

              {/* Window boundary marker */}
              <div 
                className="absolute top-0 bottom-0 border-l-2 border-dashed border-zinc-500 z-10"
                style={{ right: `${(windowSizeMs / 10000) * 100}%` }}
              >
                <div className="absolute -top-6 -translate-x-1/2 text-xs font-mono text-zinc-500 whitespace-nowrap">
                  -5s
                </div>
              </div>
              <div className="absolute top-0 bottom-0 right-0 border-l-2 border-indigo-500 z-10">
                <div className="absolute -top-6 -translate-x-1/2 text-xs font-mono text-indigo-400 whitespace-nowrap font-bold">
                  Now
                </div>
              </div>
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
              {uiLogs.map((log, i) => (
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
            {uiLogs.length === 0 && (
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
