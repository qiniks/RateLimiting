'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RefreshCw, Send } from 'lucide-react';

export default function TokenBucket() {
  const [tokens, setTokens] = useState(5);
  const capacity = 10;
  const refillRate = 1; // tokens per second
  const [isRunning, setIsRunning] = useState(true);
  const [requests, setRequests] = useState<{ id: number; status: 'accepted' | 'dropped' }[]>([]);
  const [reqId, setReqId] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setTokens(prev => Math.min(prev + 1, capacity));
    }, 1000 / refillRate);
    return () => clearInterval(interval);
  }, [isRunning, capacity, refillRate]);

  const sendRequest = useCallback(() => {
    setReqId(prev => prev + 1);
    const id = reqId + 1;
    if (tokens > 0) {
      setTokens(prev => prev - 1);
      setRequests(prev => [...prev.slice(-9), { id, status: 'accepted' }]);
    } else {
      setRequests(prev => [...prev.slice(-9), { id, status: 'dropped' }]);
    }
  }, [tokens, reqId]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold mb-3">Token Bucket</h2>
        <p className="text-zinc-400 leading-relaxed max-w-2xl">
          Tokens are added to the bucket at a fixed rate. Each request consumes one token. 
          If the bucket is empty, the request is dropped. This allows for bursts of traffic up to the bucket capacity.
        </p>
      </div>

      <div className="flex gap-4 mb-8">
        <button onClick={() => setIsRunning(!isRunning)} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? 'Pause Refill' : 'Resume Refill'}
        </button>
        <button onClick={() => { setTokens(5); setRequests([]); setReqId(0); }} className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg hover:bg-zinc-700 transition-colors text-sm font-medium">
          <RefreshCw size={16} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="flex flex-col items-center gap-6 bg-zinc-900/50 p-8 rounded-2xl border border-zinc-800">
          <div className="flex justify-between w-full max-w-[200px] text-sm font-mono text-zinc-400">
            <span>Capacity: {capacity}</span>
            <span>Rate: {refillRate}/s</span>
          </div>
          
          <div className="relative w-48 h-64 border-4 border-t-0 border-zinc-700 rounded-b-2xl flex flex-col-reverse p-3 gap-2 overflow-hidden bg-zinc-950 shadow-inner">
            <AnimatePresence>
              {Array.from({ length: tokens }).map((_, i) => (
                <motion.div
                  key={`token-${i}`}
                  initial={{ opacity: 0, y: -20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                  className="w-full h-4 bg-emerald-500 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.4)]"
                />
              ))}
            </AnimatePresence>
            {tokens === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-zinc-600 font-mono text-sm">
                EMPTY
              </div>
            )}
          </div>
          
          <div className="text-lg font-mono font-bold text-zinc-200">Tokens: {tokens}</div>
          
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
              {requests.map(req => (
                <motion.div
                  key={req.id}
                  layout
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  className={`p-4 rounded-xl flex justify-between items-center ${
                    req.status === 'accepted' 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  <span className="font-medium">Request #{req.id}</span>
                  <span className="uppercase text-xs font-bold tracking-wider px-2 py-1 rounded-md bg-black/20">
                    {req.status}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
            {requests.length === 0 && (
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
