import React, { useState } from 'react';
import { 
  Bell, 
  Search, 
  Sparkles, 
  User, 
  AlertTriangle, 
  Check, 
  Clock, 
  X
} from 'lucide-react';

interface TopbarProps {
  activePage: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  serverOnline: boolean;
}

export default function Topbar({ activePage, showToast, serverOnline }: TopbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  // Dynamic titles mapper
  const pageTitles: Record<string, { main: string; sub: string }> = {
    chat: { main: 'AI Conversational Chat', sub: 'Interactive continuous chat workspace' },
    gallery: { main: 'Community Designs Space', sub: 'Browse and clone featured builds' },
    image: { main: 'Imagen-3 Generator Studio', sub: 'Synthesize details to beautiful vector art' },
    video: { main: 'Veo-2 Motion Simulator', sub: 'Synthesize camera panning footage' },
    ide: { main: 'Studio IDE App Builder', sub: 'Single page prompts compiled to live React codes' },
    playground: { main: 'Gemini developer parameters', sub: 'Adjust slider thresholds of models' },
    library: { main: 'Resource Library Vault', sub: 'Index configurations and bulk actions' },
    dashboard: { main: 'Telemetry Dashboard analytics', sub: 'Monitor quota weights and pipelines' },
    settings: { main: 'Platform System Coordinates', sub: 'Validate tokens and revoke profiles' }
  };

  const currentMeta = pageTitles[activePage] || { main: 'Masidy Workspace', sub: 'Connected sandbox environment' };

  const systemAlerts = [
    { id: 'a1', text: 'Stripe quota warning: 4/5 Images generated', type: 'warn' },
    { id: 'a2', text: 'App "Manager App" compiled successfully!', type: 'success' }
  ];

  return (
    <div className="h-12 bg-[#141414] border-b border-[#262626] flex items-center justify-between px-5 relative z-30 select-none flex-shrink-0">
      
      {/* Page titles left */}
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-extrabold font-mono tracking-wider text-[#FF6B00] uppercase bg-[#FF6B00]/10 px-2 py-0.5 rounded">
          {activePage}
        </span>
        <div className="hidden md:block">
          <h2 className="text-xs font-bold text-white leading-none">{currentMeta.main}</h2>
          <span className="text-[9.5px] text-[#555] font-semibold mt-0.5 block leading-none">{currentMeta.sub}</span>
        </div>
      </div>

      {/* Inputs and actions Right */}
      <div className="flex items-center gap-4">
        
        {/* Micro search buffer */}
        <div 
          className={`relative bg-[#1a1a1a] border rounded-lg flex items-center px-2.5 py-1 text-xs select-none max-w-xs transition-all ${
            searchFocused ? 'border-[#FF6B00] bg-black/40' : 'border-[#262626]'
          }`}
        >
          <Search className="w-3.5 h-3.5 text-[#555] mr-1.5" />
          <input 
            type="text" 
            placeholder="Search workspace node..."
            className="bg-transparent border-none text-[11px] text-white focus:outline-none w-36 focus:w-44 transition-all placeholder-[#444]"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>

        {/* Advisory Warning */}
        {!serverOnline && (
          <span className="hidden sm:flex items-center gap-1.5 text-[9px] font-extrabold text-rose-500 uppercase font-mono tracking-wide">
            <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
            Advisory Advisory
          </span>
        )}

        {/* Notifications Icon Bell dropdown toggler */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#222] text-[#888] hover:text-white transition-all relative border border-[#2a2a2a]"
            title="Workspace Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#FF6B00] rounded-full animate-ping" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-72 bg-[#161616] border border-[#2c2c2c] rounded-2xl shadow-3xl p-3.5 space-y-3 animate-in fade-in duration-200">
              <div className="flex justify-between items-center text-[10px] font-mono font-bold text-[#555] tracking-wider uppercase border-b border-[#222] pb-2">
                <span>Platform Alerts</span>
                <button 
                  onClick={() => setShowNotifications(false)}
                  className="text-[#333] hover:text-white"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2.5">
                {systemAlerts.map(alert => (
                  <div key={alert.id} className="p-2.5 bg-black/40 rounded-xl border border-[#222] text-[11px] leading-relaxed text-[#888] flex gap-2">
                    <span className="mt-0.5 select-none">{alert.type === 'warn' ? '⚠️' : '✓'}</span>
                    <span>{alert.text}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => {
                  setShowNotifications(false);
                  showToast('Alerts marked as resolved', 'info');
                }}
                className="w-full text-center py-2 bg-[#222] hover:bg-[#FF6B00] text-white rounded-lg text-[10.5px] font-bold font-mono uppercase tracking-wider transition-colors"
              >
                Sync All Alarms
              </button>
            </div>
          )}
        </div>

        {/* Upgrade Upgrade button CTA */}
        <button 
          onClick={() => showToast('Redirecting you to checkout platform...', 'info')}
          className="hidden sm:flex px-3 py-1.5 bg-[#FF6B00] hover:bg-[#e65a00] text-white rounded-lg text-[10.5px] font-bold font-mono tracking-wider transition-all select-none gap-1 items-center"
        >
          <Sparkles className="w-3 h-3 text-white" />
          Upgrade
        </button>

      </div>
    </div>
  );
}
