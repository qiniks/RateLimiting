'use client';

import { useState } from 'react';
import TokenBucket from './components/TokenBucket';
import LeakingBucket from './components/LeakingBucket';
import FixedWindowCounter from './components/FixedWindowCounter';
import SlidingWindowLog from './components/SlidingWindowLog';
import SlidingWindowCounter from './components/SlidingWindowCounter';

const algorithms = [
  { id: 'token-bucket', name: 'Token Bucket', component: TokenBucket },
  { id: 'leaking-bucket', name: 'Leaking Bucket', component: LeakingBucket },
  { id: 'fixed-window', name: 'Fixed Window Counter', component: FixedWindowCounter },
  { id: 'sliding-log', name: 'Sliding Window Log', component: SlidingWindowLog },
  { id: 'sliding-counter', name: 'Sliding Window Counter', component: SlidingWindowCounter },
];

export default function Page() {
  const [activeAlgo, setActiveAlgo] = useState(algorithms[0].id);

  const ActiveComponent = algorithms.find(a => a.id === activeAlgo)?.component || TokenBucket;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col font-sans">
      <header className="border-b border-zinc-800 p-4 bg-zinc-900">
        <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <span className="text-indigo-500">⚡</span> Rate Limiter Visualizer
        </h1>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 border-r border-zinc-800 p-4 flex flex-col gap-2 bg-zinc-900/50">
          <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 px-2">Algorithms</div>
          {algorithms.map(algo => (
            <button
              key={algo.id}
              onClick={() => setActiveAlgo(algo.id)}
              className={`text-left px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                activeAlgo === algo.id 
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20' 
                  : 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {algo.name}
            </button>
          ))}
        </aside>
        <main className="flex-1 p-8 overflow-y-auto">
          <ActiveComponent />
        </main>
      </div>
    </div>
  );
}
