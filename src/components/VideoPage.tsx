import React, { useState, useRef } from 'react';
import { 
  Video, 
  Sparkles, 
  Download, 
  Share2, 
  Play, 
  Pause, 
  Maximize2, 
  Film, 
  Upload, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';
import { logActivity } from '../utils';

interface VideoPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

interface GeneratedVideo {
  id: string;
  title: string;
  prompt: string;
  duration: string;
  resolution: string;
  createdAt: string;
  status: 'ready' | 'processing';
  thumbnailText: string;
  videoUrl?: string;
}

export default function VideoPage({ showToast }: VideoPageProps) {
  const [prompt, setPrompt] = useState('A drone cinematic pan shot of waterfalls in thick green canyons, sunset mist');
  const [duration, setDuration] = useState('5s');
  const [resolution, setResolution] = useState('1080p');
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoStatusLine, setVideoStatusLine] = useState('');
  
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Custom video files or mock structures
  const [videos, setVideos] = useState<GeneratedVideo[]>([
    {
      id: 'vid-1',
      title: 'mountain-drone-5s.mp4',
      prompt: 'A drone cinematic pan shot of waterfalls in thick green canyons, sunset mist',
      duration: '5s',
      resolution: '1080p',
      createdAt: 'Just now',
      status: 'ready',
      thumbnailText: '⛰️',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-aerial-view-of-thick-green-forest-and-winding-river-42938-large.mp4'
    },
    {
      id: 'vid-2',
      title: 'sci-fi-timelapse.mp4',
      prompt: 'Cyberpunk street timelapse with neon signs flickering in the rain',
      duration: '10s',
      resolution: '720p',
      createdAt: 'Yesterday',
      status: 'ready',
      thumbnailText: '🏙️',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-timelapse-of-a-futuristic-city-with-neon-lights-40092-large.mp4'
    }
  ]);

  const [activeVideo, setActiveVideo] = useState<GeneratedVideo | null>(videos[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playProgress, setPlayProgress] = useState(0); 

  const handleGenerateVideo = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);
    setVideoProgress(5);
    setVideoStatusLine('Accessing veo-3-lite-generate-preview compute cores...');

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          resolution,
          aspectRatio: '16:9'
        })
      });

      if (!response.ok) {
        throw new Error(`Pipeline start error (HTTP ${response.status})`);
      }

      const initData = await response.json();
      const { operationName, mode, fallbackUrl } = initData;

      let progressVal = 15;
      setVideoProgress(progressVal);
      setVideoStatusLine('Prompt parsed & dynamic spatial lattices set up...');

      const logs = [
        'Running temporal latent diffusion...',
        'Interpolating motion frames for coherence...',
        'Denoising 3D spatial grids...',
        'Finalizing layout H.264 wrapper...'
      ];

      const pollInterval = setInterval(async () => {
        try {
          if (progressVal < 90) {
            progressVal += Math.floor(Math.random() * 8) + 6;
            setVideoProgress(Math.min(90, progressVal));
            
            const logIdx = Math.floor((progressVal / 100) * logs.length);
            setVideoStatusLine(logs[Math.min(logs.length - 1, logIdx)]);
          }

          const statusRes = await fetch('/api/video-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName, mode })
          });

          if (statusRes.ok) {
            const statusData = await statusRes.json();
            if (statusData.done) {
              clearInterval(pollInterval);
              setVideoProgress(100);
              setVideoStatusLine('Compilation final bytes assembled!');

              setTimeout(() => {
                const downloadUrl = `/api/video-download?operationName=${encodeURIComponent(operationName)}&mode=${mode}&fallbackUrl=${encodeURIComponent(fallbackUrl || '')}`;
                
                const freshId = `vid-${Date.now()}`;
                const newVideo: GeneratedVideo = {
                  id: freshId,
                  title: `veo-simulation-${Date.now().toString().slice(-4)}.mp4`,
                  prompt,
                  duration,
                  resolution,
                  createdAt: 'Just now',
                  status: 'ready',
                  thumbnailText: '🎬',
                  videoUrl: downloadUrl
                };

                setVideos(prev => [newVideo, ...prev]);
                setActiveVideo(newVideo);
                setIsGenerating(false);
                setIsPlaying(false);
                setPlayProgress(0);
                const briefPr = prompt.length > 25 ? prompt.slice(0, 25) + '...' : prompt;
                logActivity('video', `Synthesized cinematic video: "${briefPr}"`);
                showToast('Veo video logic compiled successfully!', 'success');
              }, 800);
            }
          }
        } catch (pollErr) {
          console.warn('Poll cycle warn:', pollErr);
        }
      }, 2000);

    } catch (err: any) {
      console.error(err);
      setIsGenerating(false);
      showToast(err.message || 'Error executing Veo video render.', 'error');
    }
  };

  const togglePlayback = () => {
    if (!activeVideo || !videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn('Play error:', err);
      });
    }
  };

  return (
    <div className="flex h-full overflow-hidden select-none">
      {/* Parameter Panel Left */}
      <div className="w-80 bg-[#161616] border-r border-[#2a2a2a] flex flex-col p-5 space-y-6 overflow-y-auto scrollbar-thin">
        <div>
          <h3 className="text-xs font-bold text-[#aaaaaa] tracking-wider uppercase mb-2 block font-mono">Video configuration</h3>
          <p className="text-[11px] text-[#666] font-semibold">Generate high-fidelity motion graphics with Veo-2</p>
        </div>

        {/* Prompt */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Scene Prompt</label>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="A slow motion pan-shot of high tech robot building a glowing processor chip..."
            className="w-full bg-[#111] border border-[#2a2a2a] text-xs sm:text-sm text-white rounded-xl p-3 focus:outline-none focus:border-[#FF6B00] placeholder-[#555] resize-none leading-relaxed"
          />
        </div>

        {/* Duration */}
        <div className="space-y-2.5">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Duration selector</label>
          <div className="flex bg-[#111] rounded-lg border border-[#2a2a2a] overflow-hidden p-0.5">
            {['5s', '10s', '30s'].map(d => (
              <button
                key={d}
                type="button"
                onClick={() => setDuration(d)}
                className={`flex-1 text-xs py-2 font-semibold rounded transition-all ${
                  duration === d 
                    ? 'bg-[#FF6B00] text-white font-bold' 
                    : 'text-[#888] hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Resolution */}
        <div className="space-y-2.5">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Aspect resolution</label>
          <div className="flex bg-[#111] rounded-lg border border-[#2a2a2a] overflow-hidden p-0.5">
            {['720p', '1080p'].map(res => (
              <button
                key={res}
                type="button"
                onClick={() => setResolution(res)}
                className={`flex-1 text-xs py-2 font-semibold rounded transition-all ${
                  resolution === res 
                    ? 'bg-[#FF6B00] text-white font-bold' 
                    : 'text-[#888] hover:text-white'
                }`}
              >
                {res}
              </button>
            ))}
          </div>
        </div>

        {/* Reference Frame Upload */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Initial frame reference</label>
          <div className="border border-dashed border-[#2c2c2c] bg-[#111] hover:border-[#FF6B00] rounded-xl p-6 text-center cursor-pointer transition-colors">
            <Upload className="w-5 h-5 text-[#555] mx-auto mb-2" />
            <span className="text-xs text-[#888] block font-semibold">Drop or connect reference image</span>
            <span className="text-[9px] text-[#444] font-semibold mt-0.5 block">Guide generator output style</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleGenerateVideo}
          disabled={isGenerating || !prompt.trim()}
          className="w-full bg-[#FF6B00] hover:bg-[#e65a00] text-white disabled:bg-[#2a2a2a] disabled:text-[#555] rounded-xl py-3.5 text-xs font-bold font-mono tracking-wider transition-all flex items-center justify-center gap-2.5 shadow-lg shadow-[#FF6B00]/15"
        >
          <Video className="w-4 h-4" />
          {isGenerating ? `Synthesizing ${videoProgress}%` : 'Generate Clip'}
        </button>
      </div>

      {/* Main Preview Pane */}
      <div className="flex-1 flex flex-col bg-[#111111] p-6 overflow-y-auto scrollbar-thin">
        {/* Banner */}
        <div className="flex items-center justify-between mb-5 border-b border-[#222] pb-4">
          <div>
            <h4 className="text-sm font-bold text-white">Video Studio Canvas</h4>
            <p className="text-[11.5px] text-[#888]">Render premium motion simulations of your storyboard</p>
          </div>
          <span className="bg-[#2a2a2a] px-2.5 py-1 text-[10px] font-mono rounded font-semibold text-[#888]">MODEL: VEO-3.1-LITE</span>
        </div>

        {isGenerating && (
          <div className="mb-6 p-4 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] space-y-3 animate-pulse">
            <div className="flex justify-between text-xs font-bold text-[#FF6B00]">
              <span className="flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                {videoStatusLine}
              </span>
              <span>{videoProgress}%</span>
            </div>
            <div className="w-full bg-[#222] h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-[#FF6B00] h-full transition-all duration-300" 
                style={{ width: `${videoProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Video Player Display */}
        {activeVideo ? (
          <div className="space-y-4">
            <div className="bg-[#1a1a1a] border border-[#2c2c2c] rounded-2xl overflow-hidden shadow-2xl">
              {/* Sandbox Screen */}
              <div className="aspect-video relative bg-black flex flex-col items-center justify-center border-b border-[#222]">
                
                {activeVideo.videoUrl ? (
                  <video
                    ref={videoRef}
                    key={activeVideo.id}
                    className="w-full h-full object-contain"
                    src={activeVideo.videoUrl}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onTimeUpdate={(e) => {
                      const current = e.currentTarget.currentTime;
                      const durationVal = e.currentTarget.duration || 5;
                      setPlayProgress((current / durationVal) * 100);
                    }}
                    playsInline
                    loop
                  />
                ) : (
                  <div className="text-center space-y-3.5">
                    <span className="text-6xl select-none">{activeVideo.thumbnailText}</span>
                    <p className="text-xs text-[#888] font-mono truncate max-w-md">"{activeVideo.prompt}"</p>
                  </div>
                )}

                {isPlaying && !activeVideo.videoUrl && (
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-[#FF6B00]/40 opacity-75"></span>
                    <Film className="w-10 h-10 text-white relative z-10" />
                  </div>
                )}

                {/* Subtitle badge overlay */}
                <div className="absolute bottom-5 right-5 bg-black/85 text-[10px] font-bold px-2 py-1 rounded text-white tracking-wider">
                  {activeVideo.resolution}
                </div>
              </div>

              {/* Player Timeline UI */}
              <div className="px-5 py-3.5 flex items-center gap-4 text-xs text-[#888]">
                <button 
                  onClick={togglePlayback}
                  className="p-2 bg-white/5 hover:bg-[#FF6B00] text-[#aaa] hover:text-white rounded-xl transition-all"
                  title="Play / Pause"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                <div 
                  className="flex-1 bg-[#111] h-1.5 rounded-full overflow-hidden relative cursor-pointer group"
                  onClick={(e) => {
                    if (!videoRef.current) return;
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    const pct = clickX / rect.width;
                    setPlayProgress(Math.floor(pct * 100));
                    
                    const durationVal = videoRef.current.duration || 5;
                    videoRef.current.currentTime = pct * durationVal;
                  }}
                >
                  <div 
                    className="bg-[#FF6B00] h-full rounded-full relative" 
                    style={{ width: `${playProgress}%` }}
                  />
                </div>

                <span className="font-mono text-[10.5px]">
                  {videoRef.current ? `0:0${Math.round(videoRef.current.currentTime)}` : '0:00'} / {activeVideo.duration}
                </span>

                <Maximize2 className="w-3.5 h-3.5 text-[#555] hover:text-white cursor-pointer" 
                  onClick={() => {
                    if (videoRef.current) {
                      videoRef.current.requestFullscreen().catch(() => {});
                    }
                  }}
                />
              </div>

              {/* Video Footer Actions */}
              <div className="bg-[#141414] px-5 py-3 flex items-center justify-between text-xs border-t border-[#222]">
                <span className="text-[#888] font-mono truncate max-w-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  {activeVideo.title} (Loaded from active pipeline cache)
                </span>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      if (activeVideo.videoUrl) {
                        navigator.clipboard.writeText(activeVideo.videoUrl);
                        showToast('Sharing link copied to clipboard!', 'success');
                      } else {
                        showToast('Share link copied to clipboard!', 'success');
                      }
                    }}
                    className="p-2 hover:bg-[#2a2a2a] text-white rounded-lg flex items-center gap-1.5 font-semibold text-[11px]"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share link
                  </button>
                  <a 
                    href={activeVideo.videoUrl}
                    download={activeVideo.title}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => showToast('MP4 download initialized', 'success')}
                    className="p-2 bg-[#2d2d2d] hover:bg-[#FF6B00] text-white rounded-lg flex items-center gap-1.5 font-semibold text-[11px] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download MP4
                  </a>
                </div>
              </div>
            </div>

            {/* List of Other Generations */}
            <div className="space-y-2">
              <h5 className="text-[11px] font-bold text-[#888] uppercase tracking-wider block">Generated playlist history</h5>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
                {videos.map(vid => {
                  const isActive = vid.id === activeVideo.id;
                  return (
                    <div 
                      key={vid.id}
                      onClick={() => {
                        setActiveVideo(vid);
                        setIsPlaying(false);
                      }}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all ${
                        isActive 
                          ? 'bg-[#FF6B00]/10 border-[#FF6B00]/40 text-white' 
                          : 'bg-[#1a1a1a] border-transparent hover:border-[#333] text-[#aaa]'
                      }`}
                    >
                      <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-xl select-none flex-shrink-0">
                        {vid.thumbnailText}
                      </div>
                      <div className="min-w-0 pr-1">
                        <p className="text-xs font-semibold truncate text-[#e5e5e5]">{vid.title}</p>
                        <p className="text-[10px] text-[#555] font-semibold mt-0.5 truncate uppercase font-mono">{vid.duration} • {vid.resolution}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-[#222] rounded-3xl mt-6">
            <Film className="w-10 h-10 text-[#444] mb-3" />
            <h5 className="text-xs font-bold text-[#aaaaaa]">No rendered motion simulation clips</h5>
            <p className="text-[11px] text-[#555] max-w-sm mt-1">Configure scene coordinates in the left side configuration console, and begin generating video loops.</p>
          </div>
        )}
      </div>
    </div>
  );
}
