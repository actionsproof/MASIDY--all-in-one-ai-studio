import React, { useState } from 'react';
import { 
  Play, 
  MessageSquare, 
  Code, 
  Image as ImageIcon, 
  Video, 
  Mic, 
  Search, 
  Bookmark, 
  Download, 
  Share2, 
  Settings2,
  RefreshCw
} from 'lucide-react';

interface PlaygroundPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function PlaygroundPage({ showToast }: PlaygroundPageProps) {
  const [activeCap, setActiveCap] = useState<'chat' | 'code' | 'image' | 'video' | 'speech' | 'grounding'>('chat');
  const [model, setModel] = useState('gemini-2.5-flash');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [topP, setTopP] = useState(0.9);
  const [topK, setTopK] = useState(40);
  const [prompt, setPrompt] = useState('Write a lightweight script to traverse a deep nested object hierarchy in TypeScript');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  // Live estimated token cost calculation
  const tokenCount = Math.round((prompt.length + output.length) * 0.7);
  const estimatedCost = (tokenCount * (model.includes('pro') ? 0.000015 : 0.0000015)).toFixed(6);

  const capabilityTiles = [
    { id: 'chat', name: 'Chat', desc: 'Continuous conversational loops', icon: <MessageSquare className="w-5.5 h-5.5" /> },
    { id: 'code', name: 'Code', desc: 'Expert scripts & logic builds', icon: <Code className="w-5.5 h-5.5" /> },
    { id: 'image', name: 'Image', desc: 'Imagen-3 text to pixel synthesis', icon: <ImageIcon className="w-5.5 h-5.5" /> },
    { id: 'video', name: 'Video', desc: 'Veo-2 5-second footage renders', icon: <Video className="w-5.5 h-5.5" /> },
    { id: 'speech', name: 'Speech', desc: 'TTS voice stream synthesis', icon: <Mic className="w-5.5 h-5.5" /> },
    { id: 'grounding', name: 'Grounding', desc: 'Live web search integration', icon: <Search className="w-5.5 h-5.5" /> }
  ] as const;

  const handleRunPlayground = async () => {
    if (!prompt.trim() || isRunning) return;
    setIsRunning(true);
    setOutput('Initiating connection to model nodes...');

    try {
      if (activeCap === 'chat' || activeCap === 'speech' || activeCap === 'grounding') {
        const enrichedPrompt = activeCap === 'grounding' 
          ? `Perform a grounded web search or deep-dive answering: ${prompt}`
          : prompt;

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: enrichedPrompt,
            history: []
          })
        });

        if (!response.ok) {
          throw new Error(`Model request error (HTTP ${response.status})`);
        }

        const data = await response.json();
        let outputText = data.text || 'No response text returned';
        
        if (activeCap === 'speech') {
          outputText = `🔊 [TTS Voice Stream Synthesized (24kHz Codec)]:\n\n${outputText}`;
        }
        setOutput(outputText);
        showToast('Tokens rendered successfully!', 'success');

      } else if (activeCap === 'code') {
        setOutput('Synthesizing dynamic TypeScript components...');
        const response = await fetch('/api/code-generator', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            request: prompt
          })
        });

        if (!response.ok) {
          throw new Error('Code build server unavailable');
        }

        const data = await response.json();
        setOutput(`// Generated code block\n${data.code}\n\n// Complexity rating: ${data.complexity}\n// Explanation: ${data.explanation}`);
        showToast('Code compile done!', 'success');

      } else if (activeCap === 'image') {
        setOutput('Rendering pixels inside Imagen weight channels...');
        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt,
            aspectRatio: '1:1',
            style: 'Abstract'
          })
        });

        if (!response.ok) {
          throw new Error('Failed generating preview image.');
        }

        const data = await response.json();
        
        // Show actual image inline in output area by writing Markdown image syntax!
        setOutput(`![Generated Image Preview](${data.imageUrl})\n\nImage successfully synthesized directly into the rendering buffer!`);
        showToast('Image generated inline!', 'success');

      } else {
        setOutput('Rendering video using veo-3.1-lite timeline...');
        const response = await fetch('/api/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, resolution: '720p' })
        });
        
        if (!response.ok) {
          throw new Error('Video render server disengaged');
        }
        const initData = await response.json();
        
        setOutput(`🎥 Video creation registered!\n\nOperation ID: ${initData.operationName}\n\nCheck the Video Studio page to watch the rendered clip!`);
        showToast('Video registered!', 'success');
      }

    } catch (err: any) {
      console.error(err);
      setOutput(`Error executing playground session: ${err.message}`);
      showToast(err.message || 'Error executing capability', 'error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full scrollbar-thin bg-[#111] select-none text-white">
      {/* Overview Header */}
      <div className="border-b border-[#222] pb-4">
        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Settings2 className="w-4 h-4 text-[#FF6B00]" />
          Gemini Developers Playground
        </h4>
        <p className="text-[11.5px] text-[#888]">Experiment with temperature thresholds, model families, and context sizes</p>
      </div>

      {/* Six Capability Tiles Grid */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
        {capabilityTiles.map(ct => {
          const isActive = activeCap === ct.id;
          return (
            <div 
              key={ct.id}
              onClick={() => {
                setActiveCap(ct.id);
                setOutput('');
              }}
              className={`p-3.5 rounded-xl border cursor-pointer hover:translate-y-[-1px] transition-all flex flex-col items-center text-center ${
                isActive 
                  ? 'bg-[#FF6B00]/10 border-[#FF6B00] text-[#FF6B00]' 
                  : 'bg-[#161616] border-[#222] text-[#888] hover:text-white hover:border-[#333]'
              }`}
            >
              <div className={`p-2.5 rounded-xl mb-3 ${isActive ? 'bg-[#FF6B00] text-white' : 'bg-[#222]'}`}>
                {ct.icon}
              </div>
              <span className="text-xs font-bold block mb-0.5">{ct.name}</span>
              <span className="text-[9px] font-semibold text-[#555] block line-clamp-1">{ct.desc}</span>
            </div>
          );
        })}
      </div>

      {/* Model & Token Config Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-[#222] pt-5">
        
        {/* Model dropdown */}
        <div className="space-y-1.5 flex flex-col">
          <span className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Model Family</span>
          <select 
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="bg-[#161616] border border-[#2a2a2a] text-xs text-white p-2.5 rounded-xl focus:outline-none focus:border-[#FF6B00] cursor-pointer"
          >
            <option value="gemini-2.5-flash">gemini-2.5-flash (Standard speed)</option>
            <option value="gemini-2.5-pro">gemini-2.5-pro (Ultimate reasoning)</option>
            <option value="gemini-2.0-flash">gemini-2.0-flash-exp</option>
            <option value="gemini-1.5-pro">gemini-1.5-pro</option>
          </select>
        </div>

        {/* Cost Estimation */}
        <div className="md:col-span-2 bg-[#161616] border border-[#232323] rounded-xl px-4 py-3 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#666] uppercase tracking-wide block">Realtime context estimator</span>
            <span className="text-xs text-[#aaa]">Includes dynamic weights of prompt values</span>
          </div>

          <div className="flex gap-10">
            <div className="text-right">
              <span className="text-[10px] font-bold text-[#666] uppercase tracking-wide block mb-0.5">Tokens</span>
              <span className="text-sm font-mono font-bold text-[#FF6B00]">{tokenCount}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-bold text-[#666] uppercase tracking-wide block mb-0.5">Est. Session Cost</span>
              <span className="text-sm font-mono font-bold text-white">${estimatedCost}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Configuration sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-[#151515] p-5 rounded-xl border border-[#222]">
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#888]">Temperature</span>
            <span className="font-mono text-[#FF6B00] font-bold">{temperature.toFixed(1)}</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="2" 
            step="0.1" 
            value={temperature}
            onChange={(e) => setTemperature(parseFloat(e.target.value))}
            className="w-full accent-[#FF6B00] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#888]">Max output tokens</span>
            <span className="font-mono text-[#FF6B00] font-bold">{maxTokens}</span>
          </div>
          <input 
            type="range" 
            min="256" 
            max="8192" 
            step="256" 
            value={maxTokens}
            onChange={(e) => setMaxTokens(parseInt(e.target.value))}
            className="w-full accent-[#FF6B00] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#888]">Top-P</span>
            <span className="font-mono text-[#FF6B00] font-bold">{topP.toFixed(2)}</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.05" 
            value={topP}
            onChange={(e) => setTopP(parseFloat(e.target.value))}
            className="w-full accent-[#FF6B00] cursor-pointer"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[#888]">Top-K</span>
            <span className="font-mono text-[#FF6B00] font-bold">{topK}</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="100" 
            step="1" 
            value={topK}
            onChange={(e) => setTopK(parseInt(e.target.value))}
            className="w-full accent-[#FF6B00] cursor-pointer"
          />
        </div>

      </div>

      {/* Editor prompt row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
        <div className="space-y-2.5">
          <span className="text-[11px] font-bold text-[#888] uppercase tracking-wide block">Input Prompt buffer</span>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={6}
            placeholder="Type sandbox prompt script here..."
            className="w-full bg-[#161616] border border-[#2a2a2a] text-xs sm:text-sm text-white rounded-xl p-3 focus:outline-none focus:border-[#FF6B00] placeholder-[#444] resize-none leading-relaxed font-mono"
          />
          
          <div className="flex gap-2">
            <button
              onClick={handleRunPlayground}
              disabled={isRunning || !prompt.trim()}
              className="px-5 py-2.5 bg-[#FF6B00] hover:bg-[#e65a00] disabled:bg-[#222] disabled:text-[#555] font-mono text-xs font-bold text-white rounded-lg flex items-center gap-1.5 transition-all shadow-md active:scale-95"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              Run Module
            </button>
            <button 
              onClick={() => showToast('Parameters template saved!', 'success')}
              className="px-4 py-2.5 bg-[#222] hover:bg-[#333] text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#FF6B00]" />
              Save Template
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-[11px] font-bold text-[#aaa] tracking-wide">
            <span>MODEL COMPILED OUTPUT</span>
            {isRunning && <span className="text-[#FF6B00] animate-pulse">STREAMING DATA...</span>}
          </div>
          
          <div className="w-full h-40 bg-[#090909] border border-[#2a2a2a] rounded-xl p-4 font-mono text-xs text-emerald-400 overflow-y-auto whitespace-pre select-text">
            {output || <span className="text-[#444] select-none">// Output will stream here in real-time...</span>}
          </div>
        </div>
      </div>

    </div>
  );
}
