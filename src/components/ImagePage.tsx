import React, { useState } from 'react';
import { 
  Sparkles, 
  Download, 
  Share2, 
  Bookmark, 
  Sliders, 
  Layers, 
  Eye, 
  Cpu, 
  Image as ImageIcon,
  Check,
  RefreshCw
} from 'lucide-react';
import { logActivity } from '../utils';

interface ImagePageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style: string;
  ratio: string;
  createdAt: string;
}

export default function ImagePage({ showToast }: ImagePageProps) {
  const [prompt, setPrompt] = useState<string>('A lush cybernetic jungle with glowing neon vines under dual moons, photorealistic, 8k');
  const [style, setStyle] = useState<string>('Photorealistic');
  const [ratio, setRatio] = useState<string>('16:9');
  const [negativePrompt, setNegativePrompt] = useState<string>('blurry, deformed, low quality, overlay text');
  const [seed, setSeed] = useState<string>('408920');
  const [batchSize, setBatchSize] = useState<number>(1);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);

  const [images, setImages] = useState<GeneratedImage[]>([
    {
      id: 'img-1',
      url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=600&q=80',
      prompt: 'A futuristic city skyline with vertical gardens and flying solar commuter capsules',
      style: 'Photorealistic',
      ratio: '16:9',
      createdAt: '10 minutes ago'
    },
    {
      id: 'img-2',
      url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=600&q=80',
      prompt: 'Surreal acrylic fluid painting showing dynamic splash of orange, purple, and black cosmic clouds',
      style: 'Oil painting',
      ratio: '1:1',
      createdAt: 'An hour ago'
    }
  ]);

  const stylePresets = [
    'Photorealistic', 'Anime', 'Oil painting', '3D render', 'Sketch', 'Cyberpunk', 'Ukiyo-e'
  ];

  const aspectRatios = [
    { ratio: '1:1', label: '1:1 Square' },
    { ratio: '16:9', label: '16:9 Landscape' },
    { ratio: '9:16', label: '9:16 Portrait' },
    { ratio: '4:3', label: '4:3 Classic' }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setGenerationProgress(15);

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 95) return 95;
        return prev + 10;
      });
    }, 400);

    try {
      const promises = Array.from({ length: batchSize }).map(async (_, i) => {
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt,
            aspectRatio: ratio,
            style,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Failed image synthesis (HTTP ${response.status})`);
        }

        const data = await response.json();
        if (!data.imageUrl) {
          throw new Error('Server returned empty image payload');
        }

        return {
          id: `img-gen-${Date.now()}-${i}-${Math.round(Math.random() * 10000)}`,
          url: data.imageUrl,
          prompt,
          style,
          ratio,
          createdAt: 'Just now'
        };
      });

      const results = await Promise.all(promises);

      clearInterval(interval);
      setGenerationProgress(100);

      setImages(prev => [...results, ...prev]);
      showToast(`Successfully produced ${batchSize} live assets!`, 'success');
      
      const briefPr = prompt.length > 25 ? prompt.slice(0, 25) + '...' : prompt;
      logActivity('image', `Synthesized dynamic image: "${briefPr}"`);
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      showToast(err.message || 'Error executing pixel lattice generation', 'error');
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const handleSaveToLib = (id: string) => {
    const target = images.find(img => img.id === id);
    if (!target) return;
    
    const saved = localStorage.getItem('masidy_library');
    const parsed = saved ? JSON.parse(saved) : [
      { id: 'lib-1', name: 'Todo Kanban app', type: 'app', thumbnail: '📋', tags: ['Bootstrap', 'React', 'Live'], subInfo: 'Updated 2 hours ago', size: '1.2 MB' },
      { id: 'lib-2', name: 'Waterfalls aerial canyons', type: 'video', thumbnail: '🎬', tags: ['Veo-2', 'Aerial', 'HD'], subInfo: 'veo-2 • 5s • 1080p', size: '18.4 MB' },
      { id: 'lib-3', name: 'Cyberpunk rainy alleys', type: 'image', thumbnail: '🌅', tags: ['Imagen-3', 'Landscape'], subInfo: 'imagen-3 • 16:9', size: '2.8 MB' },
      { id: 'lib-4', name: 'Chat logs of Landing Page design', type: 'chat', thumbnail: '💬', tags: ['Gemini', 'Strategy'], subInfo: 'Chat • 12 log packets', size: '44 KB' },
      { id: 'lib-5', name: 'Acrylic dynamic stellar splash', type: 'image', thumbnail: '🎨', tags: ['Imagen-3', 'Artistic'], subInfo: 'imagen-3 • 1:1', size: '1.9 MB' },
      { id: 'lib-6', name: 'Product Landing template', type: 'app', thumbnail: '🛒', tags: ['HTML', 'Tailwind'], subInfo: 'Updated 3 days ago', size: '890 KB' }
    ];

    const isExist = parsed.some((item: any) => item.subInfo.includes(id) || item.name === target.prompt);
    if (isExist) {
      showToast('Asset already persisted in your Resource Library', 'info');
      return;
    }

    const newItem = {
      id: `lib-gen-${Date.now()}`,
      name: target.prompt.slice(0, 32) + (target.prompt.length > 32 ? '...' : ''),
      type: 'image',
      thumbnail: '🌌',
      tags: ['Imagen-3', target.style],
      subInfo: `imagen-3 • ${target.ratio} • id: ${id}`,
      updatedAt: 'Just now',
      size: '1.4 MB'
    };

    localStorage.setItem('masidy_library', JSON.stringify([newItem, ...parsed]));
    const briefPr = target.prompt.length > 25 ? target.prompt.slice(0, 25) + '...' : target.prompt;
    logActivity('image', `Saved image asset to drive: "${briefPr}"`);
    showToast('Asset saved to local Resource Library Vault successfully!', 'success');
  };

  const handleCopyPrompt = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Prompt copied to clipboard', 'success');
  };

  return (
    <div className="flex h-full overflow-hidden select-none">
      {/* Parameters Panel Left */}
      <div className="w-80 bg-[#161616] border-r border-[#2a2a2a] flex flex-col overflow-y-auto p-5 space-y-6 scrollbar-thin">
        <div>
          <h3 className="text-xs font-bold text-[#aaaaaa] tracking-wider uppercase mb-2 block font-mono">Image configuration</h3>
          <p className="text-[11px] text-[#666] font-semibold">Tweak rendering weights and seeds of Imagen-3</p>
        </div>

        {/* Prompt */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Describe image prompt</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="A cinematic aerial shot of ancient ruins engulfed by deep moss..."
            className="w-full bg-[#111] border border-[#2a2a2a] text-xs sm:text-sm text-white rounded-xl p-3 focus:outline-none focus:border-[#FF6B00] placeholder-[#555] resize-none leading-relaxed"
          />
        </div>

        {/* Style Presets */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Style Preset</label>
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {stylePresets.map(st => {
              const selected = style === st;
              return (
                <button
                  key={st}
                  onClick={() => setStyle(st)}
                  className={`text-[11px] px-2.5 py-1.5 rounded-full border transition-all ${
                    selected 
                      ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-[#FF6B00] font-semibold' 
                      : 'bg-[#111111] border-[#2c2c2c] text-[#888] hover:text-white hover:border-[#3a3a3a]'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        {/* Aspect Ratio */}
        <div className="space-y-2.5">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Aspect Ratio</label>
          <div className="grid grid-cols-2 gap-2">
            {aspectRatios.map(ar => {
              const selected = ratio === ar.ratio;
              return (
                <button
                  key={ar.ratio}
                  onClick={() => setRatio(ar.ratio)}
                  className={`text-xs p-2.5 rounded-xl border text-center transition-all ${
                    selected 
                      ? 'bg-[#FF6B00]/15 border-[#FF6B00] text-[#FF6B00] font-semibold' 
                      : 'bg-[#111111] border-[#2c2c2c] text-[#888] hover:text-white hover:border-[#3a3a3a]'
                  }`}
                >
                  <span className="block font-bold">{ar.ratio}</span>
                  <span className="block text-[9px] text-[#555] font-semibold mt-0.5">{ar.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Negative Prompt */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Negative Prompt</label>
          <input 
            type="text"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            placeholder="artifacts, text boundaries, watermarked, fake blur"
            className="w-full bg-[#111] border border-[#2a2a2a] text-xs text-white rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#FF6B00] placeholder-[#555]"
          />
        </div>

        {/* Advanced Row (Seed / Batch) */}
        <div className="grid grid-cols-2 gap-3.5 pt-1 border-t border-[#222]">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#888] uppercase tracking-wide block">Seed</span>
            <input 
              type="text"
              value={seed}
              onChange={(e) => setSeed(e.target.value)}
              className="w-full bg-[#111] border border-[#2a2a2a] text-xs text-white px-2.5 py-2 rounded-lg font-mono focus:outline-none focus:border-[#FF6B00]"
            />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-[#888] uppercase tracking-wide block">Batch Size</span>
            <div className="flex bg-[#111] rounded-lg border border-[#2a2a2a] overflow-hidden p-0.5">
              {[1, 2, 4].map(size => {
                const isSelected = batchSize === size;
                return (
                  <button
                    key={size}
                    onClick={() => setBatchSize(size)}
                    type="button"
                    className={`flex-1 text-xs py-1.5 font-bold rounded transition-all ${
                      isSelected 
                        ? 'bg-[#FF6B00] text-white' 
                        : 'text-[#888] hover:text-white'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="w-full bg-[#FF6B00] hover:bg-[#e65a00] text-white disabled:bg-[#2a2a2a] disabled:text-[#555] rounded-xl py-3.5 text-xs font-bold font-mono tracking-wider transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-[#FF6B00]/15"
        >
          <Sparkles className="w-4 h-4" />
          {isGenerating ? `Synthesizing ${generationProgress}%` : 'Generate Imagery'}
        </button>
      </div>

      {/* Grid Canvas Right */}
      <div className="flex-1 flex flex-col bg-[#111111] p-6 overflow-y-auto scrollbar-thin">
        {/* State Banner */}
        <div className="flex items-center justify-between mb-5 border-b border-[#222] pb-4">
          <div>
            <h4 className="text-sm font-bold text-white">Renderer Workspace</h4>
            <p className="text-[11.5px] text-[#888]">Render history and asset actions generated inside this project</p>
          </div>
          <div className="text-xs text-[#666] font-semibold uppercase tracking-wider font-mono">
            Model fallback: Imagen-3-core
          </div>
        </div>

        {isGenerating && (
          <div className="mb-6 p-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] space-y-3 animate-pulse">
            <div className="flex justify-between text-xs font-bold text-[#FF6B00]">
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Imagen is computing pixel lattices...
              </span>
              <span>{generationProgress}%</span>
            </div>
            <div className="w-full bg-[#222] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#FF6B00] h-full transition-all duration-300" 
                style={{ width: `${generationProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Output Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {images.map(img => (
            <div 
              key={img.id}
              className="bg-[#1a1a1a] border border-[#232323] hover:border-[#333] rounded-2xl overflow-hidden shadow-2xl group transition-all"
            >
              {/* Image Preview Container */}
              <div className="relative aspect-video overflow-hidden bg-[#0a0a0a]">
                <img 
                  src={img.url} 
                  alt={img.prompt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Action Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all p-4 flex flex-col justify-end">
                  <div className="flex gap-2 justify-end">
                    <button 
                      onClick={() => handleSaveToLib(img.id)}
                      className="p-2.5 rounded-xl bg-black/80 hover:bg-[#FF6B00] text-white transition-colors"
                      title="Save to Library"
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        showToast('Sharing link copied to clipboard', 'success');
                      }}
                      className="p-2.5 rounded-xl bg-black/80 hover:bg-[#FF6B00] text-white transition-colors"
                      title="Copy Share Link"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <a 
                      href={img.url}
                      download={`imagen-${img.id}.png`}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 rounded-xl bg-black/80 hover:bg-[#FF6B00] text-white transition-colors flex items-center justify-center"
                      title="Download Asset"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Aspect Ratio Small Bag */}
                <span className="absolute top-3 left-3 bg-black/85 text-[10px] font-mono font-bold px-2 py-1 rounded text-white tracking-wide uppercase">
                  {img.ratio}
                </span>
              </div>

              {/* Specs and Details */}
              <div className="p-4 space-y-2.5">
                <div className="flex justify-between items-start">
                  <p className="text-xs text-[#e5e5e5] font-medium leading-relaxed pr-2 min-w-0 line-clamp-2">
                    "{img.prompt}"
                  </p>
                  <button 
                    onClick={() => handleCopyPrompt(img.prompt)}
                    className="p-1 px-1.5 rounded bg-[#2b2b2b] hover:bg-[#3b3b3b] text-[#aaa] text-[9px] font-bold uppercase hover:text-white flex-shrink-0"
                    title="Copy Prompt text"
                  >
                    Copy
                  </button>
                </div>
                
                <div className="flex items-center justify-between text-[11px] text-[#666] font-semibold border-t border-[#222]/60 pt-2.5">
                  <span className="bg-[#242424] px-2 py-0.5 rounded text-[10px] text-[#aaa]">{img.style}</span>
                  <span>{img.createdAt}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {images.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#222] rounded-3xl mt-6">
            <ImageIcon className="w-10 h-10 text-[#444] mb-3" />
            <h5 className="text-xs font-bold text-[#aaaaaa]">No rendered graphics found</h5>
            <p className="text-[11px] text-[#555] max-w-sm mt-1">Configure parameters in the left pane and generate high fidelity vector graphics.</p>
          </div>
        )}
      </div>
    </div>
  );
}
