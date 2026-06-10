import React, { useEffect } from 'react';
import { 
  MessageSquare, 
  ImageIcon, 
  Video, 
  Layout, 
  Cpu, 
  FolderHeart, 
  Compass, 
  LayoutDashboard, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Moon, 
  Sun,
  Bell,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';

interface SidebarProps {
  activePage: string;
  setActivePage: (p: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (c: boolean) => void;
  isDark: boolean;
  onThemeToggle: () => void;
  unreadNotifications: number;
}

export default function Sidebar({
  activePage,
  setActivePage,
  isCollapsed,
  setIsCollapsed,
  isDark,
  onThemeToggle,
  unreadNotifications
}: SidebarProps) {

  // Global Keyboard listener for Cmd+B / Ctrl+B
  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsCollapsed(!isCollapsed);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [isCollapsed, setIsCollapsed]);

  // Sidebar Menu item specs grouping
  const sections = [
    {
      title: 'Explore',
      items: [
        { id: 'chat', label: 'AI Chat', icon: <MessageSquare className="w-4 h-4" /> },
        { id: 'gallery', label: 'Gallery', icon: <Compass className="w-4 h-4" /> }
      ]
    },
    {
      title: 'Create',
      items: [
        { id: 'image', label: 'Image Generator', icon: <ImageIcon className="w-4 h-4" /> },
        { id: 'video', label: 'Video Generator', icon: <Video className="w-4 h-4" /> },
        { id: 'ide', label: 'App Builder', icon: <Layout className="w-4 h-4" /> },
        { id: 'playground', label: 'Playground', icon: <Cpu className="w-4 h-4" /> }
      ]
    },
    {
      title: 'Storage',
      items: [
        { id: 'library', label: 'My Library', icon: <FolderHeart className="w-4 h-4" /> }
      ]
    },
    {
      title: 'Manage',
      items: [
        { id: 'dashboard', label: 'Telemetry Dash', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'settings', label: 'System Settings', icon: <Settings className="w-4 h-4" /> }
      ]
    }
  ];

  return (
    <div 
      className={`bg-[#141414] border-r border-[#262626] h-full flex flex-col justify-between transition-all duration-300 select-none ${
        isCollapsed ? 'w-14' : 'w-60'
      }`}
    >
      {/* Sidebar Header: Brand Mark Logo */}
      <div className="flex items-center justify-between p-4 border-b border-[#262626]/80 flex-shrink-0">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="grid grid-cols-2 gap-0.5 flex-shrink-0">
              <div className="w-2 h-2 bg-[#FF6B00]"></div>
              <div className="w-2 h-2 bg-[#FF6B00] opacity-50"></div>
              <div className="w-2 h-2 bg-[#FF6B00] opacity-30"></div>
              <div className="w-2 h-2 bg-[#FF6B00]"></div>
            </div>
            <div>
              <h1 className="text-sm font-blacktracking-tighter text-white uppercase flex items-center leading-none">
                MASIDY <span className="text-[#FF6B00] ml-1">AI</span>
              </h1>
              <span className="text-[8.5px] text-[#666] font-extrabold uppercase mt-0.5 tracking-widest block leading-none">PRO-STUDIO</span>
            </div>
          </div>
        ) : (
          <div className="w-6 h-6 mx-auto bg-[#FF6B00] rounded flex items-center justify-center font-black text-white text-xs select-none">
            M
          </div>
        )}

        {/* Desktop close sidebar handle indicator */}
        {!isCollapsed && (
          <button 
            onClick={() => setIsCollapsed(true)}
            className="p-1 rounded-md text-neutral-500 hover:text-white hover:bg-[#202020] transition-colors"
            title="Collapse Sidebar (⌘B)"
          >
            <PanelLeftClose className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Navigation Sections Area */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-5 scrollbar-none">
        {sections.map(sec => (
          <div key={sec.title} className="space-y-1">
            {!isCollapsed && (
              <span className="text-[9.5px] font-bold text-[#555] px-3.5 uppercase tracking-widest block mb-2 font-mono">
                {sec.title}
              </span>
            )}
            
            <div className="space-y-1">
              {sec.items.map(item => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition-all ${
                      isActive 
                        ? 'bg-[#FF6B00]/10 text-white border-l-2 border-[#FF6B00]' 
                        : 'text-[#888] hover:text-white hover:bg-[#1a1a1a]'
                    }`}
                    title={isCollapsed ? item.label : undefined}
                  >
                    <span className={isActive ? 'text-[#FF6B00]' : 'text-neutral-500'}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="truncate flex-1">{item.label}</span>}
                    
                    {/* Inline alarms indicators for Library or Messages */}
                    {!isCollapsed && item.id === 'library' && (
                      <span className="bg-[#242424] text-[9px] text-[#666] px-1.5 py-0.5 rounded font-mono font-bold">
                        6
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar Footer Controls */}
      <div className="p-2 border-t border-[#262626]/80 space-y-2 flex-shrink-0">
        
        {/* Toggle Theme buttons button */}
        <button
          onClick={onThemeToggle}
          className="w-full flex items-center justify-center gap-2.5 p-2 rounded-xl text-xs text-[#888] hover:text-white hover:bg-[#1a1a1a] transition-all font-semibold"
          title={isCollapsed ? "Toggle theme template" : undefined}
        >
          {isDark ? <Sun className="w-4 h-4 text-[#FF6B00]" /> : <Moon className="w-4 h-4 text-slate-500" />}
          {!isCollapsed && <span className="font-mono text-[10.5px] tracking-wide">{isDark ? 'LIGHT MODE' : 'DARK MODE'}</span>}
        </button>

        {/* Quick Expand sidebar trigger for mobile/minimized */}
        {isCollapsed && (
          <button 
            onClick={() => setIsCollapsed(false)}
            className="w-full p-2 rounded-xl hover:bg-[#1a1a1a] text-[#888] hover:text-white flex items-center justify-center transition-all"
            title="Expand Sidebar (⌘B)"
          >
            <PanelLeftOpen className="w-4 h-4 text-[#ff6b00]" />
          </button>
        )}

        {/* Mini user profile slot */}
        {!isCollapsed && (
          <div className="bg-[#1a1a1a]/40 border border-[#232323] p-2.5 rounded-xl flex items-center gap-2 max-w-full overflow-hidden select-text">
            <div className="w-7.5 h-7.5 rounded-full bg-[#FF6B00] text-white flex items-center justify-center font-black text-xs select-none flex-shrink-0">
              M
            </div>
            <div className="min-w-0 flex-1 select-text">
              <span className="text-[11px] font-semibold text-white block truncate leading-none">masidy.dev</span>
              <span className="text-[8.5px] text-[#666] font-bold block bg-emerald-500/10 text-emerald-500 px-1 py-0.5 rounded-md mt-1 w-max leading-none">Pro Tier</span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
