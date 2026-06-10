import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Check, 
  Info,
  Clock
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ChatPage from './components/ChatPage';
import ImagePage from './components/ImagePage';
import VideoPage from './components/VideoPage';
import AppBuilderPage from './components/AppBuilderPage';
import PlaygroundPage from './components/PlaygroundPage';
import LibraryPage from './components/LibraryPage';
import GalleryPage from './components/GalleryPage';
import DashboardPage from './components/DashboardPage';
import SettingsPage from './components/SettingsPage';

interface Status {
  hasKey: boolean;
  nodeEnv: string;
}

export default function App() {
  const [activePage, setActivePage] = useState<string>('chat');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(true);
  
  // Server connection status
  const [serverStatus, setServerStatus] = useState<Status | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Check backend server status on load
  useEffect(() => {
    fetch('/api/status')
      .then((res) => {
        if (!res.ok) throw new Error('Offline');
        return res.json();
      })
      .then((data) => {
        setServerStatus(data);
        if (!data.hasKey) {
          showToast('GEMINI_API_KEY is not configured. Falling back to local simulated pipelines.', 'info');
        }
      })
      .catch((err) => {
        console.error('Server offline check:', err);
        setServerStatus({ hasKey: false, nodeEnv: 'development-simulation' });
      });
  }, []);

  // Theme swapping effects
  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
    showToast(`Interface swapped to ${!isDarkTheme ? 'Dark Mode' : 'Light Mode'}`, 'success');
  };

  // App Builder Clone triggers (used by Gallery/Remix page buttons)
  const [clonedPrompt, setClonedPrompt] = useState<string>('');
  const handleCloneFromGallery = (promptText: string) => {
    setClonedPrompt(promptText);
    setActivePage('ide'); // Launch builder page
  };

  // Render correct nested component
  const renderActivePage = () => {
    switch (activePage) {
      case 'chat':
        return <ChatPage isDark={isDarkTheme} showToast={showToast} />;
      case 'image':
        return <ImagePage showToast={showToast} />;
      case 'video':
        return <VideoPage showToast={showToast} />;
      case 'ide':
        return <AppBuilderPage showToast={showToast} isDark={isDarkTheme} />;
      case 'playground':
        return <PlaygroundPage showToast={showToast} />;
      case 'library':
        return (
          <LibraryPage 
            showToast={showToast} 
            onNavigateToTab={(tab) => setActivePage(tab)} 
          />
        );
      case 'gallery':
        return (
          <GalleryPage 
            showToast={showToast} 
            onCloneProject={handleCloneFromGallery} 
          />
        );
      case 'dashboard':
        return (
          <DashboardPage 
            showToast={showToast} 
            onNavigateToTab={(tab) => setActivePage(tab)} 
          />
        );
      case 'settings':
        return (
          <SettingsPage 
            showToast={showToast} 
            isDark={isDarkTheme} 
            onThemeToggle={toggleTheme} 
          />
        );
      default:
        return <ChatPage isDark={isDarkTheme} showToast={showToast} />;
    }
  };

  return (
    <div className={`h-screen w-screen flex overflow-hidden font-sans transition-colors duration-200 ${
      isDarkTheme ? 'bg-[#111111] text-[#e5e5e5]' : 'bg-[#f7f7f7] text-[#111111] light-overrides'
    }`}>
      
      {/* Dynamic inline styles overrides for instant Light theme toggling */}
      {!isDarkTheme && (
        <style dangerouslySetInnerHTML={{ __html: `
          .light-overrides {
            color-scheme: light !important;
          }
          .light-overrides h1, 
          .light-overrides h2, 
          .light-overrides h3, 
          .light-overrides h4, 
          .light-overrides h5, 
          .light-overrides h6 {
            color: #111111 !important;
          }
          .light-overrides input, 
          .light-overrides textarea, 
          .light-overrides select {
            background-color: #ffffff !important;
            border-color: #e2e8f0 !important;
            color: #111111 !important;
          }
          .light-overrides select option {
            background-color: #ffffff !important;
            color: #111111 !important;
          }
          .light-overrides button {
            /* Keep accent buttons beautiful, modify light borders */
          }
          /* Override panels */
          .light-overrides bg-[#141414],
          .light-overrides bg-[#161616],
          .light-overrides bg-[#1a1a1a] {
            background-color: #ffffff !important;
            border-color: #e2e8f0 !important;
          }
          .light-overrides .bg-[#141414],
          .light-overrides .bg-[#161616],
          .light-overrides .bg-[#1a1a1a],
          .light-overrides .bg-[#111111],
          .light-overrides .bg-[#151515] {
            background-color: #ffffff !important;
            border-color: #e2e8f0 !important;
          }
          .light-overrides .border-r,
          .light-overrides .border-b,
          .light-overrides .border-t,
          .light-overrides .border {
            border-color: #e2e8f0 !important;
          }
          .light-overrides .text-[#888],
          .light-overrides .text-[#aaaaaa],
          .light-overrides .text-neutral-500,
          .light-overrides .text-[#666] {
            color: #475569 !important;
          }
          .light-overrides .text-white {
            color: #0f172a !important;
          }
          .light-overrides .bg-[#111] {
            background-color: #f8fafc !important;
          }
          .light-overrides .bg-black\\/60,
          .light-overrides .bg-black\\/80,
          .light-overrides .bg-black\\/30 {
            background-color: rgba(0,0,0,0.05) !important;
          }
          .light-overrides .bg-neutral-50\\/50 {
            background-color: #f1f5f9 !important;
          }
        `}} />
      )}

      {/* Styled Toast Banner notification overlay */}
      {toast && (
        <div id="toast-overlay" className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl border text-xs transition-all animate-in fade-in slide-in-from-top-4 duration-300 ${
          toast.type === 'error' 
            ? 'bg-[#1a1a1a]/95 border-rose-500/40 text-rose-300 shadow-rose-950/20' 
            : toast.type === 'info' 
              ? 'bg-[#1a1a1a]/95 border-amber-500/40 text-white shadow-amber-950/20' 
              : 'bg-[#1a1a1a]/95 border-[#FF6B00]/40 text-white shadow-[#FF6B00]/10'
        }`}>
          <div className="flex-shrink-0">
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-500" />
            ) : toast.type === 'info' ? (
              <Info className="w-5 h-5 text-amber-500" />
            ) : (
              <Check className="w-5 h-5 text-[#FF6B00]" strokeWidth={3} />
            )}
          </div>
          <p className="font-bold text-white pr-2 leading-tight">{toast.message}</p>
        </div>
      )}

      {/* Shared Sidebar Component */}
      <Sidebar 
        activePage={activePage}
        setActivePage={setActivePage}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isDark={isDarkTheme}
        onThemeToggle={toggleTheme}
        unreadNotifications={2}
      />

      {/* Workspace central stream (Topbar + Dynamic central rendering) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Topbar 
          activePage={activePage} 
          showToast={showToast} 
          serverOnline={serverStatus !== null}
        />
        
        {/* Render container */}
        <div className="flex-1 overflow-hidden relative">
          {renderActivePage()}
        </div>
      </div>

    </div>
  );
}
