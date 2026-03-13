'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Send } from 'lucide-react';

export default function SlidingWindowCounter() {
  const limit = 10;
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
  const previousWindowStart = currentWindowStart - windowSizeMs;
  
  const currentCount = windows[currentWindowStart] || 0;
  const previousCount = windows[previousWindowStart] || 0;
  
  const overlapPercentage = (windowSizeMs - (currentTime - currentWindowStart)) / windowSizeMs;
  const estimatedCount = Math.floor(previousCount * overlapPercentage + currentCount);

  const sendRequest = useCallback(() => {
    reqIdRef.current += 1;
    const id = reqIdRef.current;
    const now = Date.now();
    const windowStart = Math.floor(now / windowSizeMs) * windowSizeMs;
    const prevWindowStart = windowStart - windowSizeMs;
    
    setWindows(prev => {
      const curr = prev[windowStart] || 0;
      const prevC = prev[prevWindowStart] || 0;
      const overlap = (windowSizeMs - (now - windowStart)) / windowSizeMs;
      const est = Math.floor(prevC * overlap + curr);
      
      if (est < limit) {
        setLogs(l => [...l.slice(-9), { id, status: 'accepted', time: now }]);
        return { ...prev, [windowStart]: curr + 1 };
      } else {
        setLogs(l => [...l.slice(-9), { id, status: 'dropped', time: now }]);
        return prev;
      }
    });
  }, [limit, windowSizeMs]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-3">Sliding Window Counter</h2>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">
          A hybrid approach. It uses a weighted average of the previous window's count and the current window's count to estimate the current rate.
          Smooths out traffic bursts at window edges without the memory overhead of the Sliding Log.
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={() => { setWindows({}); setLogs([]); reqIdRef.current = 0; }} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="flex flex-col items-center gap-8 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
          
          <div className="w-full bg-zinc-950 rounded-xl p-6 border border-zinc-800 relative shadow-inner">
            <div className="flex justify-between text-sm font-mono text-zinc-400 mb-6">
              <span>Limit: {limit} req / 5s</span>
              <span>Estimated: <span className={estimatedCount >= limit ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>{estimatedCount}</span></span>
            </div>
            
            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between items-center bg-zinc-900 p-4 rounded-lg border border-zinc-800">
                <span className="text-zinc-500">Previous Window</span>
                <span className="text-zinc-300 font-medium">{previousCount} reqs &times; {(overlapPercentage * 100).toFixed(0)}% weight</span>
              </div>
              <div className="flex justify-center text-zinc-600 font-bold text-xl">+</div>
              <div className="flex justify-between items-center bg-zinc-900 p-4 rounded-lg border border-zinc-800">
                <span className="text-zinc-500">Current Window</span>
                <span className="text-zinc-300 font-medium">{currentCount} reqs</span>
              </div>
              <div className="flex justify-center text-zinc-600 font-bold text-xl">=</div>
              <div className="flex justify-between items-center bg-indigo-950/40 p-4 rounded-lg border border-indigo-500/40 shadow-inner">
                <span className="text-indigo-400 font-semibold">Estimated Rate</span>
                <span className="text-indigo-400 font-bold text-xl">{estimatedCount}</span>
              </div>
            </div>
            
            {/* Visual representation of overlap */}
            <div className="mt-8">
              <div className="text-xs font-mono text-zinc-500 mb-2 flex justify-between">
                <span>Time progress</span>
                <span>{((currentTime - currentWindowStart) / 1000).toFixed(1)}s / 5.0s</span>
              </div>
              <div className="h-4 flex rounded-full overflow-hidden bg-zinc-950 border border-zinc-800 shadow-inner">
                <div 
                  className="bg-zinc-700 h-full transition-all duration-100" 
                  style={{ width: `${overlapPercentage * 100}%` }}
                  title="Previous window weight"
                />
                <div 
                  className="bg-indigo-500 h-full transition-all duration-100 shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                  style={{ width: `${(1 - overlapPercentage) * 100}%` }}
                  title="Current window weight"
                />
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
