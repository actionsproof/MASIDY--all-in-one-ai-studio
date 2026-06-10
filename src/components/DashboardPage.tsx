import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Cpu, 
  MessageSquare, 
  Image as ImageIcon, 
  Video, 
  Rocket, 
  UserPlus, 
  History, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { LibraryItem, Thread } from '../types';
import { WorkspaceActivity } from '../utils';

interface DashboardPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateToTab: (tab: 'chat' | 'ide' | 'img') => void;
}

export default function DashboardPage({ showToast, onNavigateToTab }: DashboardPageProps) {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d');
  
  // Real dynamic states loaded from localStorage
  const [libraryCount, setLibraryCount] = useState({ apps: 0, images: 0, videos: 0, total: 0 });
  const [threadCount, setThreadCount] = useState(0);
  const [activities, setActivities] = useState<WorkspaceActivity[]>([]);

  useEffect(() => {
    // 1. Get Library counts
    try {
      const savedLibrary = localStorage.getItem('masidy_library');
      if (savedLibrary) {
        const parsed: LibraryItem[] = JSON.parse(savedLibrary);
        const apps = parsed.filter(i => i.type === 'app').length;
        const images = parsed.filter(i => i.type === 'image').length;
        const videos = parsed.filter(i => i.type === 'video').length;
        setLibraryCount({ apps, images, videos, total: parsed.length });
      } else {
        setLibraryCount({ apps: 2, images: 2, videos: 1, total: 5 });
      }
    } catch (e) {
      console.error(e);
    }

    // 2. Get Thread counts
    try {
      const savedThreads = localStorage.getItem('masidy_threads');
      if (savedThreads) {
        const parsed: Thread[] = JSON.parse(savedThreads);
        setThreadCount(parsed.length);
      } else {
        setThreadCount(2); // default thread length
      }
    } catch (e) {
      console.error(e);
    }

    // 3. Get recent activities log
    try {
      const savedActivities = localStorage.getItem('masidy_activities');
      if (savedActivities) {
        setActivities(JSON.parse(savedActivities));
      } else {
        // Initial defaults
        const defaultActs: WorkspaceActivity[] = [
          { id: 'act-1', type: 'app', text: 'App template compiled successfully inside IDE workspace', time: '2 hours ago' },
          { id: 'act-2', type: 'image', text: 'Synthesized cybernetic jungle design using Imagen-3 (16:9)', time: '4 hours ago' },
          { id: 'act-3', type: 'chat', text: 'Brainstormed responsive flexbox structures in fresh thread', time: 'Yesterday' }
        ];
        setActivities(defaultActs);
        localStorage.setItem('masidy_activities', JSON.stringify(defaultActs));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const resourceStats = [
    { label: 'Active Applications', current: libraryCount.apps, max: 20, color: 'bg-[#FF6B00]' },
    { label: 'Generated Imagery', current: libraryCount.images, max: 50, color: 'bg-amber-500' },
    { label: 'Cinematic Videos', current: libraryCount.videos, max: 10, color: 'bg-indigo-500' },
    { label: 'Interactive Chat Threads', current: threadCount, max: 100, color: 'bg-emerald-500' }
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full scrollbar-thin bg-[#111] text-white select-none">
      
      {/* Banner */}
      <div className="border-b border-[#222] pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#FF6B00]" />
            Workspace Analytics & Assets Tracker
          </h4>
          <p className="text-[11.5px] text-[#888]">Monitor active assets, generation counters, and dynamic timeline streams</p>
        </div>

        {/* 7d / 30d Toggle controls */}
        <div className="flex bg-[#161616] border border-[#222] p-1 rounded-xl text-xs">
          {(['7d', '30d', '90d'] as const).map(range => (
            <button
              key={range}
              onClick={() => {
                setTimeRange(range);
                showToast(`Switched telemetry chart to ${range}`, 'info');
              }}
              className={`px-3 py-1.5 rounded-lg font-bold text-[10px] uppercase font-mono tracking-wider transition-all ${
                timeRange === range 
                  ? 'bg-[#FF6B00] text-white' 
                  : 'text-[#888] hover:text-white'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Card Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-[#161616] border border-[#222] rounded-2xl p-4 space-y-2">
          <span className="text-[10px] font-bold text-[#666] tracking-wider uppercase font-mono block">Dynamic Threads</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[#FF6B00]">{threadCount}</span>
            <span className="text-xs text-[#555] font-semibold">threads active</span>
          </div>
          <p className="text-[10.5px] text-[#888] font-medium">Real conversational pipelines</p>
        </div>

        <div className="bg-[#161616] border border-[#222] rounded-2xl p-4 space-y-2">
          <span className="text-[10px] font-bold text-[#666] tracking-wider uppercase font-mono block">Image Library</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-amber-500">{libraryCount.images}</span>
            <span className="text-xs text-[#555] font-semibold">assets</span>
          </div>
          <p className="text-[10.5px] text-[#888] font-medium font-mono">Imagen-3 high fidelity renders</p>
        </div>

        <div className="bg-[#161616] border border-[#222] rounded-2xl p-4 space-y-2">
          <span className="text-[10px] font-bold text-[#666] tracking-wider uppercase font-mono block">Total Apps Built</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-white">{libraryCount.apps}</span>
            <span className="text-xs text-[#555] font-semibold">active</span>
          </div>
          <p className="text-[10.5px] text-[#888] font-medium">Sleek front-end builds saved</p>
        </div>

        <div className="bg-[#161616] border border-[#222] rounded-2xl p-4 space-y-2 relative overflow-hidden">
          <span className="text-[10px] font-bold text-[#666] tracking-wider uppercase font-mono block">Total Library Assets</span>
          <span className="text-2xl font-bold font-mono text-indigo-400 block pt-0.5">{libraryCount.total}</span>
          <p className="text-[10.5px] text-[#888] font-medium">Overall resources compiled</p>
        </div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* Large SVG activity chart (Col-span-2) */}
        <div className="md:col-span-2 bg-[#161616] border border-[#222] rounded-2xl p-5 space-y-4">
          <div className="flex justify-between items-center text-xs font-bold text-[#aaa]">
            <span>WORKSPACE COMPILATION VOLUMES</span>
            <span className="text-[10px] font-mono text-[#555] whitespace-nowrap">Status: Synchronized with Local Storage</span>
          </div>

          {/* Core high fidelity SVG Line Chart */}
          <div className="w-full h-44 relative bg-black/30 rounded-xl border border-[#222]/50 p-2 flex flex-col justify-end">
            
            {/* Custom SVG line */}
            <svg className="absolute inset-0 w-full h-full p-6 text-[#FF6B00]" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* grid lines */}
              <line x1="0" y1="20" x2="100" y2="20" stroke="#222" strokeWidth="0.5" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="#222" strokeWidth="0.5" />
              <line x1="0" y1="80" x2="100" y2="80" stroke="#222" strokeWidth="0.5" />

              {/* glowing path */}
              <path 
                d="M 0 80 Q 25 50 50 70 T 80 40 T 100 60" 
                fill="none" 
                stroke="#FF6B00" 
                strokeWidth="1.5" 
                className="drop-shadow-[0_2px_4px_rgba(255,107,0,0.5)]"
              />
              {/* fill gradient area */}
              <path 
                d="M 0 80 Q 25 50 50 70 T 80 40 T 100 60 L 100 100 L 0 100 Z" 
                fill="url(#grad)" 
                opacity="0.08"
              />

              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FF6B00" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>

            {/* X Axis Labels */}
            <div className="flex justify-between text-[8px] font-mono font-bold tracking-wider text-[#555] px-4 pt-1 uppercase">
              <span>{timeRange === '7d' ? 'Mon' : 'Day 1'}</span>
              <span>{timeRange === '7d' ? 'Wed' : 'Day 15'}</span>
              <span>{timeRange === '7d' ? 'Fri' : 'Day 20'}</span>
              <span>{timeRange === '7d' ? 'Sun' : 'Day 30'}</span>
            </div>
          </div>
        </div>

        {/* Usage thresholds indicators (Col-span-1) */}
        <div className="bg-[#161616] border border-[#222] rounded-2xl p-5 space-y-4">
          <span className="text-xs font-bold text-[#aaa] tracking-wide block uppercase">Asset Allocation</span>
          
          <div className="space-y-4">
            {resourceStats.map(bar => {
              const pct = Math.min(100, Math.round((bar.current / bar.max) * 100)) || 2;
              return (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-semibold text-[#888]">
                    <span>{bar.label}</span>
                    <span className="font-mono">{bar.current} / {bar.max}</span>
                  </div>
                  {/* Slider bar bg */}
                  <div className="w-full bg-[#111] h-1.5 rounded-full overflow-hidden">
                    <div className={`${bar.color} h-full rounded-full transition-all duration-300`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Quick shortcuts and logs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* Quick Launch Shortcuts widgets */}
        <div className="md:col-span-2 bg-[#161616] border border-[#222] rounded-2xl p-5 space-y-3.5">
          <span className="text-xs font-bold text-[#aaa] tracking-wide block uppercase">WORKSPACE QUICK SHORTCUTS</span>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <button 
              onClick={() => onNavigateToTab('ide')}
              className="p-3 bg-black/40 border border-[#222] hover:border-[#FF6B00]/40 rounded-xl flex items-center gap-2.5 hover:bg-[#FF6B00]/5 transition-all text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center text-sm font-semibold">
                +
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold block text-white">App Builder</span>
                <span className="text-[10px] text-[#444] font-semibold block uppercase">IDE</span>
              </div>
            </button>

            <button 
              onClick={() => onNavigateToTab('chat')}
              className="p-3 bg-black/40 border border-[#222] hover:border-[#FF6B00]/40 rounded-xl flex items-center gap-2.5 hover:bg-[#FF6B00]/5 transition-all text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center text-sm font-semibold">
                💬
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold block text-white">AI Developer Chat</span>
                <span className="text-[10px] text-[#444] font-semibold block uppercase font-mono">Gemini</span>
              </div>
            </button>

            <button 
              onClick={() => onNavigateToTab('img')}
              className="p-3 bg-black/40 border border-[#222] hover:border-[#FF6B00]/40 rounded-xl flex items-center gap-2.5 hover:bg-[#FF6B00]/5 transition-all text-left"
            >
              <div className="w-8 h-8 rounded-lg bg-[#FF6B00]/10 text-[#FF6B00] flex items-center justify-center text-sm">
                🌌
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold block text-white">Image Suite</span>
                <span className="text-[10px] text-[#444] font-semibold block uppercase font-mono">Imagen-3</span>
              </div>
            </button>
          </div>
        </div>

        {/* Recent timeline event logs widget */}
        <div className="bg-[#161616] border border-[#222] rounded-2xl p-5 space-y-3.5 flex flex-col justify-between">
          <span className="text-xs font-bold text-[#aaa] tracking-wide block uppercase font-mono">Recent Actions Log</span>
          
          <div className="space-y-3">
            {activities.slice(0, 3).map((evt) => (
              <div key={evt.id} className="flex gap-2.5 text-[11px] leading-relaxed select-text">
                <Clock className="w-3.5 h-3.5 text-[#555] flex-shrink-0 mt-0.5" />
                <div className="min-w-0 select-text">
                  <p className="text-[#888] font-semibold select-text pr-1">{evt.text}</p>
                  <p className="text-[9.5px] text-[#444] font-bold mt-0.5">{evt.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
