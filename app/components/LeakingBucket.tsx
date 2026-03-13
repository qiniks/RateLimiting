'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RefreshCw, Send, Droplets } from 'lucide-react';

export default function LeakingBucket() {
  const capacity = 8;
  const leakRate = 1; // requests per second
  const [queue, setQueue] = useState<{ id: number }[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const [logs, setLogs] = useState<{ id: number; status: 'queued' | 'dropped' | 'processed' }[]>([]);
  const reqIdRef = useRef(0);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setQueue(prev => {
        if (prev.length > 0) {
          const processed = prev[0];
          setLogs(l => [...l.slice(-9), { id: processed.id, status: 'processed' }]);
          return prev.slice(1);
        }
        return prev;
      });
    }, 1000 / leakRate);
    return () => clearInterval(interval);
  }, [isRunning, leakRate]);

  const sendRequest = useCallback(() => {
    reqIdRef.current += 1;
    const id = reqIdRef.current;
    
    setQueue(prev => {
      if (prev.length < capacity) {
        setLogs(l => [...l.slice(-9), { id, status: 'queued' }]);
        return [...prev, { id }];
      } else {
        setLogs(l => [...l.slice(-9), { id, status: 'dropped' }]);
        return prev;
      }
    });
  }, [capacity]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-3">Leaking Bucket</h2>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">
          Requests are added to a queue (bucket). They are processed (leak) at a constant rate.
          If the queue is full, new requests are dropped. This smooths out bursty traffic into a steady stream.
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={() => setIsRunning(!isRunning)} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? 'Pause Processing' : 'Resume Processing'}
        </button>
        <button onClick={() => { setQueue([]); setLogs([]); reqIdRef.current = 0; }} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="flex flex-col items-center gap-6 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
          <div className="flex justify-between w-full max-w-[200px] text-sm font-mono text-zinc-400">
            <span>Capacity: {capacity}</span>
          </div>
          
          {/* Bucket Visualization */}
          <div className="relative w-48 h-64 border-4 border-t-0 border-zinc-700 rounded-b-2xl flex flex-col-reverse p-3 gap-2 overflow-hidden bg-zinc-950 shadow-inner">
            <AnimatePresence>
              {queue.map((req) => (
                <motion.div
                  key={`req-${req.id}`}
                  layout
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20, scale: 0.8, transition: { duration: 0.2 } }}
                  className="w-full h-6 bg-blue-500 rounded flex items-center justify-center text-xs font-bold text-white shadow-[0_0_12px_rgba(59,130,246,0.4)]"
                >
                  Req #{req.id}
                </motion.div>
              ))}
            </AnimatePresence>
            {queue.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-mono text-sm">
                EMPTY
              </div>
            )}
          </div>
          
          <div className={`flex items-center gap-2 ${isRunning && queue.length > 0 ? 'text-blue-400 animate-pulse' : 'text-zinc-500'}`}>
             <Droplets size={20} />
             <span className="text-sm font-mono font-medium">Processing at {leakRate} req/s</span>
          </div>

          <div className="text-lg font-mono font-bold text-zinc-200">In Queue: {queue.length}</div>
          
          <button
            onClick={sendRequest}
            className="mt-2 flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all active:scale-95 shadow-lg shadow-indigo-900/20 w-full justify-center"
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
                  key={`${log.id}-${log.status}-${i}`}
                  layout
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  className={`p-4 rounded-xl flex justify-between items-center ${
                    log.status === 'processed' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                    log.status === 'queued' ? 'bg-zinc-500/10 text-zinc-400 border border-zinc-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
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
