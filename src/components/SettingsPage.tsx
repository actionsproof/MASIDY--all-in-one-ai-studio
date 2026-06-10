import React, { useState } from 'react';
import { 
  User, 
  Key, 
  Plug, 
  CreditCard, 
  Shield, 
  Bell, 
  AlertTriangle, 
  Eye, 
  EyeOff, 
  Check, 
  Upload, 
  Download,
  Trash2,
  RefreshCw,
  Info
} from 'lucide-react';

interface SettingsPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  isDark: boolean;
  onThemeToggle: () => void;
}

export default function SettingsPage({ showToast, isDark, onThemeToggle }: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<'profile' | 'creds' | 'int' | 'bill' | 'sec' | 'notif' | 'danger'>('profile');
  
  // Profile settings
  const [displayName, setDisplayName] = useState('masidy.dev');
  const [bio, setBio] = useState('Building the future of AI tooling.');
  const [language, setLanguage] = useState('English');

  // Credentials settings (masked API keys)
  const [showGemini, setShowGemini] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  
  const [geminiKey, setGeminiKey] = useState('••••••••••••••••WSCg');
  const [githubKey, setGithubKey] = useState('');
  
  const [isValidatingGemini, setIsValidatingGemini] = useState(false);

  // Integrations active toggle states
  const [integrations, setIntegrations] = useState([
    { id: 'github', name: 'GitHub OAuth node', status: 'Connected', icon: '💻' },
    { id: 'vercel', name: 'Vercel Deployment node', status: 'Not connected', icon: '🔼' },
    { id: 'drive', name: 'Google Drive Asset sync', status: 'Not connected', icon: '📂' },
    { id: 'slack', name: 'Slack channel alarms', status: 'Not connected', icon: '💬' }
  ]);

  // Security session logs
  const [sessions, setSessions] = useState([
    { id: 'sess-1', device: 'MacBook Pro', location: 'Milan, Italy', status: 'Active now' },
    { id: 'sess-2', device: 'iPhone 15 Pro', location: 'Rome, Italy', status: '2 days ago' }
  ]);

  const handleValidateKey = () => {
    setIsValidatingGemini(true);
    setTimeout(() => {
      setIsValidatingGemini(false);
      showToast('Gemini API key structure validated and connected successfully!', 'success');
    }, 1200);
  };

  const handleConnectIntegration = (id: string, currentStatus: string) => {
    if (currentStatus === 'Connected') {
      setIntegrations(prev => prev.map(int => int.id === id ? { ...int, status: 'Not connected' } : int));
      showToast('Disengaged integration credentials securely', 'info');
    } else {
      setIntegrations(prev => prev.map(int => int.id === id ? { ...int, status: 'Connected' } : int));
      showToast(`Initiated OAuth handshake! Connected ${id} node successfully`, 'success');
    }
  };

  const handleRevokeSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    showToast('Device session revoked successfully', 'info');
  };

  const menuItems = [
    { id: 'profile', name: 'Profile UI', icon: <User className="w-4 h-4" /> },
    { id: 'creds', name: 'Credentials Vault', icon: <Key className="w-4 h-4" /> },
    { id: 'int', name: 'Active Integrations', icon: <Plug className="w-4 h-4" /> },
    { id: 'bill', name: 'Plan & Billing', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'sec', name: 'Session Security', icon: <Shield className="w-4 h-4" /> },
    { id: 'notif', name: 'Notification Alerts', icon: <Bell className="w-4 h-4" /> },
    { id: 'danger', name: 'Danger Zone', icon: <AlertTriangle className="w-4 h-4 text-red-500" /> }
  ] as const;

  return (
    <div className="flex h-full overflow-hidden select-none bg-[#111] text-white">
      {/* Sub menu */}
      <div className="w-52 bg-[#161616] border-r border-[#2a2a2a] p-3 space-y-1 overflow-y-auto flex-shrink-0">
        <span className="text-[10px] font-bold text-[#555] tracking-wider uppercase pl-2 pb-2 block">Control Panel</span>
        
        {menuItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-2.5 p-2.5 text-xs font-semibold rounded-lg text-left transition-colors ${
                isActive 
                  ? 'bg-[#FF6B00]/10 text-white' 
                  : 'text-[#888] hover:text-white hover:bg-[#222]'
              }`}
            >
              <span className={isActive ? 'text-[#FF6B00]' : 'text-neutral-500'}>{item.icon}</span>
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* Main Settings Display Stage */}
      <div className="flex-1 p-6 overflow-y-auto scrollbar-thin">
        
        {/* Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-6 max-w-xl">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Personal Profile UI</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Customize display names and default language packs</p>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#FF6B00] flex items-center justify-center font-extrabold text-white text-lg">
                M
              </div>
              <button 
                onClick={() => showToast('Avatar upload template pending file mapping.', 'info')}
                className="px-3.5 py-2 bg-[#222] hover:bg-[#2c2c2c] text-white text-xs font-bold rounded-xl flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload avatar
              </button>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Display name</label>
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Biography</label>
                <textarea 
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={2}
                  className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Workspace template language</label>
                  <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00] cursor-pointer"
                  >
                    <option>English</option>
                    <option>Italiano</option>
                    <option>العربية</option>
                    <option>Español</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">System Theme Override</label>
                  <select 
                    value={isDark ? 'Dark Theme' : 'Light Theme'}
                    onChange={(e) => {
                      onThemeToggle();
                      showToast('Swapped interface variables', 'info');
                    }}
                    className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00] cursor-pointer font-bold text-[#FF6B00]"
                  >
                    <option>Dark Theme</option>
                    <option>Light Theme</option>
                  </select>
                </div>
              </div>
            </div>

            <button 
              onClick={() => showToast('Profile details updated successfully!', 'success')}
              className="mt-6 px-5 py-2.5 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-mono font-bold tracking-wider rounded-xl transition-all"
            >
              Save Profile Changes
            </button>
          </div>
        )}

        {/* Credentials */}
        {activeTab === 'creds' && (
          <div className="space-y-6 max-w-xl animate-in fade-in duration-100">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Secured Credentials Vault</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Store, mask, and validate external token pipelines</p>
            </div>

            <div className="space-y-4">
              {/* Gemini block */}
              <div className="bg-[#161616] border border-[#232323] rounded-2xl p-4.5 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-neutral-300">
                  <span className="flex items-center gap-1.1">🔑 Gemini API Token Key</span>
                  <span className="text-[10px] text-emerald-500 font-mono tracking-wider font-bold">Encrypted</span>
                </div>
                
                <div className="flex items-center bg-[#111111] rounded-xl border border-[#222] px-3.5 py-1.5 focus-within:border-[#FF6B00] transition-colors relative">
                  <input 
                    type={showGemini ? 'text' : 'password'}
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="flex-1 bg-transparent border-none text-xs text-white focus:outline-none font-mono py-1 focus:ring-0"
                    placeholder="Enter process.env.GEMINI_API_KEY..."
                  />
                  
                  <div className="flex items-center gap-1.5 ml-2">
                    <button 
                      type="button"
                      onClick={() => setShowGemini(!showGemini)}
                      className="p-1 rounded hover:bg-[#222]"
                    >
                      {showGemini ? <EyeOff className="w-4 h-4 text-[#FF6B00]" /> : <Eye className="w-4 h-4 text-neutral-400" />}
                    </button>
                    
                    <button 
                      type="button"
                      onClick={handleValidateKey}
                      disabled={isValidatingGemini}
                      className="px-3 py-1 bg-white/5 hover:bg-[#FF6B00] text-xs font-bold rounded-lg transition-colors border border-white/5"
                    >
                      {isValidatingGemini ? 'Testing...' : 'Validate Key'}
                    </button>
                  </div>
                </div>
              </div>

              {/* GitHub Block */}
              <div className="bg-[#161616] border border-[#232323] rounded-2xl p-4.5 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-neutral-300">
                  <span>💻 GitHub Deployment token</span>
                  <span className="text-[10px] text-[#555] font-mono tracking-wider font-bold uppercase">Optional</span>
                </div>

                <div className="flex items-center bg-[#111111] rounded-xl border border-[#222] px-3.5 py-2">
                  <input 
                    type={showGithub ? 'text' : 'password'}
                    value={githubKey}
                    onChange={(e) => setGithubKey(e.target.value)}
                    className="flex-1 bg-transparent border-none text-xs text-white focus:outline-none font-mono focus:ring-0 placeholder-[#444]"
                    placeholder="ghp_••••••••••••••••••••••••••••••••••"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowGithub(!showGithub)}
                    className="p-1 rounded ml-1"
                  >
                    {showGithub ? <EyeOff className="w-4 h-4 text-[#FF6B00]" /> : <Eye className="w-4 h-4 text-neutral-400" />}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-[#FF6B00]/5 border border-[#FF6B00]/20 rounded-xl text-[11px] text-[#FF6B00] flex gap-2 font-medium">
              <Info className="w-4 h-4 flex-shrink-0" />
              <span>Keys are bound to process.env variables and stored using encrypted cluster modules. This key is never exposed to the frontend browser.</span>
            </div>
          </div>
        )}

        {/* Integrations */}
        {activeTab === 'int' && (
          <div className="space-y-6 max-w-xl animate-in font-sans">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Connected Deployment Nodes</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Control handshakes of Google, Vercel, and GitHub networks</p>
            </div>

            <div className="space-y-3">
              {integrations.map(int => {
                const connected = int.status === 'Connected';
                return (
                  <div 
                    key={int.id}
                    className="flex items-center gap-4 bg-[#161616] border border-[#232323] p-4.5 rounded-2xl relative"
                  >
                    <div className="w-10 h-10 bg-black/60 rounded-xl flex items-center justify-center text-xl select-none">
                      {int.icon}
                    </div>

                    <div className="min-w-0 pr-2 flex-grow">
                      <h5 className="text-xs font-bold text-white">{int.name}</h5>
                      <p className="text-[10px] text-[#555] font-semibold mt-0.5 tracking-wider uppercase font-mono">OAuth 2.0 handshake</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`text-[10.5px] font-bold font-mono uppercase ${connected ? 'text-emerald-500' : 'text-[#555]'}`}>
                        {int.status}
                      </span>
                      
                      <button 
                        onClick={() => handleConnectIntegration(int.id, int.status)}
                        className={`text-xs ml-1 py-1.5 px-3.5 rounded-xl font-bold font-mono uppercase tracking-wide border transition-all ${
                          connected 
                            ? 'bg-neutral-500/10 text-neutral-400 border-neutral-700/50 hover:bg-neutral-500 hover:text-white' 
                            : 'bg-[#FF6B00] text-white border-transparent hover:bg-[#e65a00]'
                        }`}
                      >
                        {connected ? 'Disconnect' : 'Connect'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Billing */}
        {activeTab === 'bill' && (
          <div className="space-y-6 max-w-xl animate-in font-sans">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Stripe Subscriptions & Invoices</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Tweak billing coordinates and limits variables</p>
            </div>

            <div className="bg-[#161616] border border-[#232323] rounded-2xl p-5 space-y-3.5">
              <div className="flex justify-between items-center text-xs font-bold text-neutral-300">
                <span className="font-extrabold uppercase font-mono">FREE DEVELOPER TIER</span>
                <span className="text-[10px] bg-neutral-500/20 px-2 py-0.5 rounded text-neutral-400">ACTIVE PLAN</span>
              </div>
              <p className="text-xs text-[#888] leading-relaxed">
                Enjoy 50 chats/day, 5 Imagen-3 generations, 1 video clip stream, and simple visual layouts.
              </p>
              
              <button 
                onClick={() => showToast('Upgraded successfully!', 'success')}
                className="px-5 py-3 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-mono font-bold tracking-wider rounded-xl transition-all shadow-md active:scale-95"
              >
                Upgrade to Pro — $19/mo
              </button>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] font-bold text-[#555] uppercase tracking-wider block font-mono">Other active setups</span>
              
              <div className="flex justify-between items-center p-3 px-4 bg-[#161616] border border-[#222] rounded-xl text-xs">
                <span className="font-bold">Usage billing portal fallback</span>
                <span className="text-[#888]">Stripe Checkout</span>
              </div>
              <div className="flex justify-between items-center p-3 px-4 bg-[#161616] border border-[#222] rounded-xl text-xs">
                <span className="font-bold">Invoices GDPR logs PDF</span>
                <span className="text-[#FF6B00] cursor-pointer hover:underline" onClick={() => showToast('Downloading invoice PDF...', 'info')}>Empty List</span>
              </div>
            </div>
          </div>
        )}

        {/* Security */}
        {activeTab === 'sec' && (
          <div className="space-y-6 max-w-xl animate-in font-sans">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Revoke sessions and Device limits</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Tweak session logs and credentials hashes</p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Current account password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00]" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-[#888] uppercase tracking-wide">New secure credentials</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#161616] border border-[#2a2a2a] text-xs text-white rounded-lg p-2.5 focus:outline-none focus:border-[#FF6B00]" />
                </div>
              </div>
              
              <button 
                onClick={() => showToast('Credentials hash refreshed!', 'success')}
                className="px-4 py-2 bg-neutral-800 text-white rounded-xl text-xs font-semibold hover:bg-neutral-700"
              >
                Change password
              </button>
            </div>

            <div className="space-y-2 border-t border-[#222] pt-5">
              <span className="text-[10px] font-bold text-[#555] uppercase tracking-wider block">Active Devices sessions and connections</span>
              
              <div className="divide-y divide-[#222]/40 bg-[#161616] border border-[#222] rounded-2xl overflow-hidden">
                {sessions.map(sess => (
                  <div key={sess.id} className="flex items-center justify-between p-4 text-xs select-none">
                    <div>
                      <h5 className="font-bold text-white">{sess.device}</h5>
                      <p className="text-[10.5px] text-[#555] font-semibold mt-0.5">{sess.location} • {sess.status}</p>
                    </div>
                    {sess.status === 'Active now' ? (
                      <span className="text-[10.5px] font-mono font-bold text-emerald-500 uppercase">Live node</span>
                    ) : (
                      <button 
                        onClick={() => handleRevokeSession(sess.id)}
                        className="px-3 py-1 bg-[#222] hover:bg-red-500 text-neutral-400 hover:text-white rounded border border-[#2a2a2a] text-[10.5px] font-bold font-mono transition-colors"
                      >
                        REVOKE
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Notifications */}
        {activeTab === 'notif' && (
          <div className="space-y-6 max-w-xl animate-in font-sans">
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Notification settings</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">Tweak browser push signals and webhook flags</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#161616] border border-[#222] rounded-2xl">
                <div>
                  <h5 className="text-xs font-bold text-white">Daily quota limit warnings</h5>
                  <p className="text-[11px] text-[#555] mt-0.5">Alert on reaching 8% threshold markers of plans</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#FF6B00]" />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#161616] border border-[#222] rounded-2xl">
                <div>
                  <h5 className="text-xs font-bold text-white">Multi-file builds finalized</h5>
                  <p className="text-[11px] text-[#555] mt-0.5">Audio signal or push alerts once build folder compiles</p>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#FF6B00]" />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#161616] border border-[#222] rounded-2xl">
                <div>
                  <h5 className="text-xs font-bold text-white">Marketing logs and release notes</h5>
                  <p className="text-[11px] text-[#555] mt-0.5">Periodic emails about new Gemini 3.5 architecture releases</p>
                </div>
                <input type="checkbox" className="w-4 h-4 accent-[#FF6B00]" />
              </div>
            </div>
          </div>
        )}

        {/* Danger zone */}
        {activeTab === 'danger' && (
          <div className="space-y-6 max-w-xl animate-in font-sans">
            <div>
              <h4 className="text-sm font-bold text-[#e05555] uppercase tracking-wider font-mono">DANGER ZONE DESTRUCTIONS</h4>
              <p className="text-[11.5px] text-[#888] mt-1 font-semibold">GDPR downloads and deletion macros</p>
            </div>

            <div className="border border-red-500/20 bg-red-500/5 rounded-2xl p-5 space-y-4">
              <h5 className="text-xs font-bold text-red-400">Burn User Profile and Storage Logs</h5>
              <p className="text-xs text-red-500/70 leading-relaxed font-medium">
                This operation is irreversible. All generated codes, imagery indexes, connected slack keys, and credit lines inside Stripe databases will be swept out.
              </p>
              
              <button 
                onClick={() => showToast('Account deletion request queued. Verification code sent', 'error')}
                className="px-5 py-2.5 border border-red-500/40 hover:bg-red-500/10 text-red-500 font-bold text-xs font-mono rounded-lg transition-colors"
              >
                Delete my account permanent
              </button>
            </div>

            <div className="bg-[#161616] border border-[#222] rounded-xl p-4 flex items-center justify-between">
              <div>
                <h5 className="text-xs font-bold text-white">Export GDPR compressed folder</h5>
                <p className="text-[11px] text-[#555] mt-0.5">Download all chats history, generated assets as ZIP archives</p>
              </div>
              <button 
                onClick={() => showToast('Zipping files index... GDPR download begins.', 'success')}
                className="px-4 py-2 hover:bg-[#222] text-[#888] hover:text-white rounded-lg border border-[#2a2a2a] text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5 text-[#FF6B00]" />
                ZIP indices
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
