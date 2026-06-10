import React, { useState } from 'react';
import { 
  Heart, 
  GitFork, 
  Search, 
  Sparkles, 
  Globe, 
  Trophy, 
  ExternalLink,
  Plus
} from 'lucide-react';
import { GalleryProject } from '../types';

interface GalleryPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onCloneProject: (prompt: string) => void;
}

export default function GalleryPage({ showToast, onCloneProject }: GalleryPageProps) {
  const [activeCategory, setActiveCategory] = useState<'Featured' | 'All' | 'Games' | 'Tools' | 'AI' | 'Creative'>('Featured');
  const [search, setSearch] = useState('');

  const [projects, setProjects] = useState<GalleryProject[]>([
    {
      id: 'gal-1',
      name: 'Cosmic Flow',
      category: 'Creative',
      thumbnail: '🌌',
      likes: 284,
      forks: 47,
      creator: 'quantum_coder',
      description: 'A mathematical gravitational particle simulation renderer using HTML5 and Canvas'
    },
    {
      id: 'gal-2',
      name: 'Map Explorer',
      category: 'Tools',
      thumbnail: '🗺️',
      likes: 196,
      forks: 31,
      creator: 'geo_dev',
      description: 'A dynamic visual store locator schema integrated with custom Google Map platform API vectors'
    },
    {
      id: 'gal-3',
      name: 'Pixel Quest',
      category: 'Games',
      thumbnail: '🎮',
      likes: 512,
      forks: 89,
      creator: 'retro_maker',
      description: 'An interactive 8-bit grid physics crawler built with standard CSS box-shadows'
    },
    {
      id: 'gal-4',
      name: 'Data Studio',
      category: 'Tools',
      thumbnail: '📊',
      likes: 143,
      forks: 22,
      creator: 'biz_analyst',
      description: 'Analytics hub dashboard compiling raw CSV files to responsive Recharts visualizations'
    },
    {
      id: 'gal-5',
      name: 'Chat Bot Pro',
      category: 'AI',
      thumbnail: '🤖',
      likes: 378,
      forks: 64,
      creator: 'ai_hustler',
      description: 'Continuous memory state machine wrapper around Gemini prompt grounding nodes'
    },
    {
      id: 'gal-6',
      name: 'Beat Maker Studio',
      category: 'Creative',
      thumbnail: '🎵',
      likes: 221,
      forks: 38,
      creator: 'lofi_vibes',
      description: 'Visual music board synthesizer with customizable filters and timeline tracking'
    }
  ]);

  const handleRemix = (proj: GalleryProject) => {
    onCloneProject(`Build a fully functional ${proj.name} — ${proj.description}. Integrate custom styling and layouts.`);
    showToast(`Remixing brand template: ${proj.name} inside your Workspace IDE`, 'success');
  };

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        return { ...p, likes: p.likes + 1 };
      }
      return p;
    }));
    showToast('Project upvoted!', 'success');
  };

  const filtered = projects.filter(p => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory || (activeCategory === 'Featured' && p.likes > 200);
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description.toLowerCase().includes(search.toLowerCase()) ||
                          p.creator.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full scrollbar-thin bg-[#111] text-white select-none">
      
      {/* Featured Banner Card */}
      <div className="bg-gradient-to-r from-[#161616] via-[#1a1a1a] to-[#242424] border border-[#2a2a2a] rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
        
        {/* Abstract graphics details */}
        <div className="absolute right-0 top-0 translate-y-[-20%] translate-x-[20%] w-60 h-60 bg-[#FF6B00]/5 rounded-full blur-3xl select-none" />

        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider text-[#FF6B00] uppercase">
            <Trophy className="w-4 h-4" />
            Top Featured Build of the Sprint
          </div>

          <h3 className="text-xl md:text-2xl font-extrabold text-white">
            Remix community achievements live
          </h3>
          <p className="text-xs text-[#aaa] font-medium leading-relaxed">
            Browse and download vetted application stacks published by the community. Tinker, clone, and deploy custom modifications instantly using the App Builder.
          </p>

          <div className="flex gap-2">
            <button 
              onClick={() => {
                const mapProj = projects.find(p => p.id === 'gal-3')!;
                handleRemix(mapProj);
              }}
              className="px-4 py-2 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-bold font-mono rounded-lg transition-colors flex items-center gap-1.5"
            >
              Remix featured quests
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
            
            <button 
              onClick={() => showToast('Feature available to Pro builders.', 'info')}
              className="px-4 py-2 border border-[#2c2c2c] hover:border-neutral-500 text-[#888] hover:text-white rounded-lg text-xs font-semibold"
            >
              Publish your stack
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0 bg-black/40 border border-[#222] p-4 rounded-2xl select-text">
          <span className="text-5xl select-none">🎮</span>
          <div>
            <h5 className="text-sm font-bold text-white">Pixel Quest v1.2</h5>
            <p className="text-[11px] text-[#888] font-semibold mt-0.5">Likes: 512 • Author: retro_maker</p>
          </div>
        </div>

      </div>

      {/* Categories Bar & Search Input */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-[#222]/80 pt-6 gap-4">
        <div className="flex gap-1.5 overflow-x-auto bg-[#161616] border border-[#232323] p-1 rounded-xl">
          {(['Featured', 'All', 'Games', 'Tools', 'AI', 'Creative'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-2 rounded-lg font-bold text-xs uppercase tracking-wide transition-all ${
                activeCategory === cat 
                  ? 'bg-[#FF6B00] text-white' 
                  : 'text-[#888] hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative bg-[#161616] border border-[#222] rounded-xl flex items-center p-2 max-w-xs w-full">
          <Search className="w-4 h-4 text-[#444] mr-2" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates, authors..."
            className="bg-transparent border-none text-xs text-white px-1 outline-none w-full placeholder-[#444]"
          />
        </div>
      </div>

      {/* Main Grid display */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filtered.map(proj => (
          <div 
            key={proj.id}
            onClick={() => handleRemix(proj)}
            className="group bg-[#161616] border border-[#232323] hover:border-[#FF6B00]/40 rounded-2xl overflow-hidden cursor-pointer shadow-xl relative transition-all duration-200 hover:translate-y-[-2px]"
          >
            {/* Visual stage thumbnail */}
            <div className="aspect-video bg-black/80 flex flex-col items-center justify-center text-5xl relative overflow-hidden select-none border-b border-[#222]">
              {proj.thumbnail}

              {/* Hover overlay remix triggers */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => handleRemix(proj)}
                  className="px-4 py-2 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-bold font-mono rounded-lg select-none flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Remix App
                </button>
              </div>
            </div>

            {/* Title descriptions */}
            <div className="p-4 space-y-2.5 select-text">
              <div className="flex justify-between items-start">
                <div className="min-w-0 pr-2">
                  <h5 className="text-xs font-bold text-white group-hover:text-[#FF6B00] transition-colors truncate">{proj.name}</h5>
                  <p className="text-[10px] text-[#555] font-semibold mt-0.5">Author: <span className="hover:underline">{proj.creator}</span></p>
                </div>
                <span className="bg-[#242424] px-2 py-0.5 rounded text-[9.5px] uppercase font-mono text-[#aaa]">{proj.category}</span>
              </div>

              <p className="text-[11.5px] text-[#888] font-medium leading-relaxed select-text line-clamp-2">
                {proj.description}
              </p>

              <div className="flex items-center gap-4 text-[10.5px] text-[#666] font-semibold border-t border-[#222]/40 pt-2.5">
                <button 
                  onClick={(e) => handleLike(proj.id, e)}
                  className="flex items-center gap-1 hover:text-[#FF6B00] transition-colors"
                  title="Appreciate project"
                >
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  {proj.likes} Upvotes
                </button>
                <div className="flex items-center gap-1">
                  <GitFork className="w-3.5 h-3.5 text-blue-400" />
                  {proj.forks} clones
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
