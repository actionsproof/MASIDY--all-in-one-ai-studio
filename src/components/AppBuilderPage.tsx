import React, { useState } from 'react';
import { 
  Plus, 
  Send, 
  Sparkles, 
  Layers, 
  FolderOpen, 
  FileCode, 
  Download, 
  Rocket, 
  Github, 
  Play, 
  Undo2, 
  ChevronRight, 
  ChevronLeft, 
  Maximize2, 
  Check, 
  X,
  FileText,
  AlertTriangle,
  RefreshCw,
  Search
} from 'lucide-react';
import { IDEFile, IDEStep } from '../types';

interface AppBuilderPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  isDark: boolean;
}

export default function AppBuilderPage({ showToast, isDark }: AppBuilderPageProps) {
  // Navigation: 'A' (main screen) or 'B' (IDE screen)
  const [screen, setScreen] = useState<'A' | 'B'>('A');
  const [prompt, setPrompt] = useState<string>('');

  // IDE states
  const [activeFile, setActiveFile] = useState<string>('App.jsx');
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  
  // Collapse Panel states
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [midPanelOpen, setMidPanelOpen] = useState(true);

  // Live compiled To-Do list state (interactive sandbox running in simulated frame)
  interface SandboxTask {
    id: string;
    text: string;
    priority: 'High' | 'Medium' | 'Low';
    completed: boolean;
  }

  const [sandboxTasks, setSandboxTasks] = useState<SandboxTask[]>([
    { id: 't1', text: 'Design platform mockup', priority: 'High', completed: true },
    { id: 't2', text: 'Configure Vercel API and credentials', priority: 'Medium', completed: false },
    { id: 't3', text: 'Test Stripe checkout webhook hooks', priority: 'Low', completed: false }
  ]);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  // IDE build messages & steps
  const [ideChat, setIdeChat] = useState<string[]>([
    'Initializing prompt analysis...',
    'Reviewing Google Sheets and Slack integration nodes...',
    'Writing the complete React file tree structure...'
  ]);
  const [ideInput, setIdeInput] = useState('');

  const [files, setFiles] = useState<IDEFile[]>([
    {
      name: 'App.jsx',
      language: 'jsx',
      status: 'done',
      code: `import React, { useState } from 'react';\nimport TodoItem from './TodoItem';\nimport './styles.css';\n\nexport default function App() {\n  const [tasks, setTasks] = useState([\n    { id: 't1', text: 'Design platform mockup', priority: 'High', completed: true }\n  ]);\n\n  const handleToggle = (id) => {\n    setTasks(prev => prev.map(t => {\n      return t.id === id ? { ...t, completed: !t.completed } : t;\n    }));\n  };\n\n  return (\n    <main className="todo-box">\n      <h1>Task Manager</h1>\n      {tasks.map(t => (\n        <TodoItem key={t.id} task={t} onToggle={handleToggle} />\n      ))}\n    </main>\n  );\n}`
    },
    {
      name: 'TodoItem.jsx',
      language: 'jsx',
      status: 'writing',
      code: `import React from 'react';\n\nexport default function TodoItem({ task, onToggle }) {\n  return (\n    <div className={\`task-item \${task.completed ? 'completed' : ''}\`}>\n      <input \n        type="checkbox" \n        checked={task.completed}\n        onChange={() => onToggle(task.id)}\n      />\n      <span className="text">{task.text}</span>\n      <span className={\`badge \${task.priority.toLowerCase()}\`}>\n        {task.priority}\n      </span>\n    </div>\n  );\n}`
    },
    {
      name: 'styles.css',
      language: 'css',
      status: 'done',
      code: `.todo-box {\n  background: #ffffff;\n  border-radius: 12px;\n  padding: 24px;\n  box-shadow: 0 4px 20px rgba(0,0,0,0.05);\n}\n\n.task-item {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 10px;\n  border-radius: 6px;\n}\n\n.task-item.completed span.text {\n  text-decoration: line-through;\n  color: #999;\n}`
    },
    {
      name: 'useDragDrop.js',
      language: 'js',
      status: 'queued',
      code: `// useDragDrop hook to handle mouse positions and dnd operations\nexport function useDragDrop(items) {\n  // State indices being re-ordered...\n  return { dndProps: {} };\n}`
    }
  ]);

  const steps: IDEStep[] = [
    { id: 1, title: 'Compile folder blueprints', status: 'done' },
    { id: 2, title: 'Create App.jsx container file', status: 'done' },
    { id: 3, title: 'Inject draggable handle states', status: 'active' },
    { id: 4, title: 'Bootstrap client persistent storage', status: 'queued' }
  ];

  const luckyApps = [
    'A drag-and-drop Kanban card board with custom visual labels, dark theme, and export capabilities.',
    'A personal financial tracker using Recharts bar animations and localStorage synchronization.',
    'An interactive retro synthesizer canvas keyboard that plays sine waves with customizable octaves.',
    'A pomodoro tracking clock with custom audio notifications and daily goal progress circles.'
  ];

  const handleFeelingLucky = () => {
    const randomApp = luckyApps[Math.floor(Math.random() * luckyApps.length)];
    setPrompt(randomApp);
    showToast('Injected fresh sandbox template!', 'success');
  };

  const handleStartBuild = async () => {
    if (!prompt.trim()) {
      showToast('Please type or inject an idea description first', 'info');
      return;
    }
    showToast('Registering virtual environment...', 'info');
    setScreen('B');
    
    setIdeChat([
      'Accessing Gemini compiler nodes...',
      'Synthesizing full application layout...',
      'Assembling file package boundaries...'
    ]);

    try {
      const response = await fetch('/api/code-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request: prompt })
      });

      if (!response.ok) {
        throw new Error('Compiler node offline');
      }

      const data = await response.json();
      
      setFiles(prev => prev.map(f => {
        if (f.name === 'App.jsx') {
          return {
            ...f,
            code: data.code,
            status: 'done'
          };
        }
        return f;
      }));

      setIdeChat(prev => [
        ...prev,
        'Successfully compiled App.jsx according to specifications!',
        `Complexity level evaluated: ${data.complexity}`,
        `Overview: ${data.explanation}`
      ]);
      showToast('Application successfully built & running live!', 'success');

    } catch (err: any) {
      console.error(err);
      setIdeChat(prev => [...prev, `[Exception] Failed compiling codeblocks: ${err.message}`]);
      showToast('Compiler failed to write files.', 'error');
    }
  };

  const currentFileObj = files.find(f => f.name === activeFile) || files[0];

  // Simulated live preview operations
  const handleToggleSandboxTask = (id: string) => {
    setSandboxTasks(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    }));
    showToast('Sandbox state recalculated', 'success');
  };

  const handleCreateSandboxTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask: SandboxTask = {
      id: `task-${Date.now()}`,
      text: newTaskText.trim(),
      priority: newTaskPriority,
      completed: false
    };

    setSandboxTasks([...sandboxTasks, newTask]);
    setNewTaskText('');
    showToast('Task added to live preview sandbox', 'success');
  };

  const handleDeleteSandboxTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSandboxTasks(prev => prev.filter(t => t.id !== id));
    showToast('Task deleted from compiled frame', 'info');
  };

  const handleDeployToVercel = () => {
    showToast('Provisioning safe build folder on Vercel...', 'info');
    setTimeout(() => {
      showToast('App live on: https://masidy-preview-app-xyz.vercel.app', 'success');
    }, 1500);
  };

  // Chat inside IDE to add/edit features
  const handleSendIdeChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideInput.trim()) return;

    const query = ideInput.trim();
    setIdeChat(prev => [...prev, `User command: "${query}"`]);
    setIdeInput('');

    showToast('Compiling instruction changes...', 'info');
    
    try {
      const activeCode = files.find(f => f.name === 'App.jsx')?.code || '';
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `The current App.jsx code is:\n\`\`\`jsx\n${activeCode}\n\`\`\`\n\nThe user wants this change: "${query}". Generate ONLY the modified JSX code for App.jsx. Keep it as single clean block. Do NOT surround with other markdown conversational elements. Just return the React code.`,
          history: []
        })
      });

      if (!response.ok) throw new Error('Refining server offline');
      const data = await response.json();
      
      let refined = data.text || '';
      if (refined.includes('```')) {
        const matches = refined.match(/```(?:jsx|javascript|js)?\n([\s\S]*?)```/);
        if (matches && matches[1]) {
          refined = matches[1];
        }
      }

      setFiles(prev => prev.map(f => {
        if (f.name === 'App.jsx') {
          return {
            ...f,
            code: refined,
            status: 'done'
          };
        }
        return f;
      }));

      setIdeChat(prev => [...prev, 'Features integrated! Changes hot-loaded onto viewport.']);
      showToast('Refinement synced live!', 'success');

    } catch (err: any) {
      console.error(err);
      showToast('Error editing file tree nodes', 'error');
    }
  };

  // Simple custom highlight system
  const highlightCode = (code: string) => {
    return code.split('\n').map((line, idx) => {
      // Find keywords
      let lineHtml = line
        .replace(/import/g, '<span class="text-[#FF6B00]">import</span>')
        .replace(/export default/g, '<span class="text-[#FF6B00]">export default</span>')
        .replace(/const|let|var/g, '<span class="text-[#a855f7]">const</span>')
        .replace(/return/g, '<span class="text-[#FF6B00]">return</span>')
        .replace(/function/g, '<span class="text-[#3b82f6]">function</span>')
        .replace(/useState|useEffect/g, '<span class="text-[#0ea5e9]">useState</span>')
        .replace(/div|main|span|h1|input|button/g, '<span class="text-[#10b981]">&amp;</span>');

      return (
        <div key={idx} className="flex select-text leading-relaxed font-mono">
          <span className="w-8 select-none text-[#444] text-[10px] text-right pr-2">{idx + 1}</span>
          <span dangerouslySetInnerHTML={{ __html: lineHtml || '&nbsp;' }} />
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#111]">
      {/* SCREEN A: Prompter Landing Area */}
      {screen === 'A' && (
        <div className="flex-1 flex flex-col justify-center items-center py-10 px-6 overflow-y-auto scrollbar-none max-w-4xl mx-auto w-full">
          
          <div className="text-center space-y-2 mb-10">
            <h2 className="text-3xl font-extrabold text-white tracking-tight leading-tighter">
              Build your ideas with <span className="text-[#FF6B00]">Masidy AI</span>
            </h2>
            <p className="text-xs text-[#888] font-semibold max-w-lg mx-auto">
              State your product spec down to the pixel. Our engine generates multi-file React architectures and compiles live preview codes.
            </p>
          </div>

          {/* Large Prompt Field */}
          <div className="w-full bg-[#161616] border border-[#2a2a2a] hover:border-[#3a3a3a] focus-within:border-[#FF6B00] rounded-2xl p-4 transition-colors shadow-2xl relative">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your target application — e.g. An elegant workspace calendar with custom notifications, dark theme, and drag-and-drop cards..."
              rows={4}
              className="w-full bg-transparent border-none text-xs sm:text-sm text-white focus:outline-none focus:ring-0 placeholder-[#444] resize-none leading-relaxed"
            />

            <div className="flex items-center justify-between border-t border-[#222] pt-3.5 mt-2">
              <div className="flex gap-2">
                <button 
                  onClick={() => showToast('Microphone calibration pending...', 'info')}
                  className="p-2 rounded-lg bg-[#222] hover:bg-[#333] text-[#888] hover:text-white transition-all text-xs flex items-center justify-center"
                  title="Speech-to-Text Input"
                >
                  🎤
                </button>
                <button 
                  onClick={() => showToast('Open system file attachments', 'info')}
                  className="p-2 rounded-lg bg-[#222] hover:bg-[#333] text-[#888] hover:text-white transition-all text-xs flex items-center justify-center animate-pulse"
                  title="Upload design wireframe"
                >
                  📎
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={handleFeelingLucky}
                  className="px-3.5 py-1.5 rounded-full border border-[#FF6B00]/30 hover:border-[#FF6B00] bg-[#FF6B00]/10 hover:bg-[#FF6B00]/20 text-[#FF6B00] text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  I'm feeling lucky
                </button>
                <button 
                  onClick={handleStartBuild}
                  className="px-5 py-1.5 rounded-full bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-bold transition-all shadow-md shadow-[#FF6B00]/10 flex items-center gap-1"
                >
                  Build App
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Integration Chip Bar */}
          <div className="mt-8 text-center space-y-2.5 w-full">
            <span className="text-[10px] font-bold text-[#555] uppercase tracking-wider block">Include API and system extensions</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {[
                { name: 'Build an Android app', icon: '📱' },
                { name: 'Google Drive integration', icon: '📂' },
                { name: 'Google Sheets sync', icon: '📊' },
                { name: 'Gmail automated triggers', icon: '✉️' },
                { name: 'Google Calendar sync', icon: '📅' },
                { name: 'Slack channel notifications', icon: '💬' }
              ].map(chip => (
                <button
                  key={chip.name}
                  onClick={() => {
                    setPrompt(prev => prev ? `${prev} Include ${chip.name}.` : `Create a web application with ${chip.name}.`);
                    showToast(`Injected requirements for ${chip.name}`, 'info');
                  }}
                  className="px-3 py-1.5 bg-[#161616] border border-[#232323] hover:border-[#FF6B00]/40 text-xs text-[#888] hover:text-white rounded-full transition-all flex items-center gap-1.5"
                >
                  <span>{chip.icon}</span>
                  <span>{chip.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Idea Showcase */}
          <div className="mt-12 w-full space-y-4">
            <div className="flex justify-between items-center text-xs font-bold border-b border-[#222] pb-2 text-[#aaa]">
              <span>REMEMBER AND CLONE IDEAS</span>
              <span className="text-[#FF6B00] cursor-pointer">BROWSE PORTFOLIOS →</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'Cosmic Flow', tag: 'Visualization', emoji: '🌌' },
                { name: 'Map Explorer', tag: 'Tool', emoji: '🗺️' },
                { name: 'Pixel Quest', tag: 'Retro Game', emoji: '🎮' },
                { name: 'Data Studio', tag: 'Analytics', emoji: '📊' }
              ].map((proj) => (
                <div 
                  key={proj.name}
                  onClick={() => {
                    setPrompt(`Create a ${proj.name.toLowerCase()} inspired app containing responsive ${proj.tag.toLowerCase()} components, charts, and animations.`);
                    showToast(`Cloned template: ${proj.name}. Ready to compile!`, 'success');
                  }}
                  className="bg-[#1a1a1a] border border-[#222] hover:border-[#FF6B00]/40 rounded-xl p-3 cursor-pointer hover:translate-y-[-2px] transition-all text-center relative group"
                >
                  <span className="text-3xl block mb-2">{proj.emoji}</span>
                  <p className="text-xs font-bold text-white mb-0.5">{proj.name}</p>
                  <p className="text-[10px] text-[#555] font-semibold">{proj.tag}</p>
                  
                  {/* Remix pill overlay */}
                  <span className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 bg-[#FF6B00] text-white text-[8px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wide transition-all">
                    Remix
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* SCREEN B: Dynamic Three-Panel IDE */}
      {screen === 'B' && (
        <div className="flex-1 flex overflow-hidden border-t border-[#222]">
          
          {/* Panel 1: Compile stream & chatbot (Left) */}
          {leftPanelOpen && (
            <div className="w-64 bg-[#141414] border-r border-[#262626] flex flex-col flex-shrink-0">
              <div className="p-3 border-b border-[#262626] flex items-center justify-between text-xs text-white">
                <span className="font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF6B00] animate-ping" />
                  Masidy AI Builder
                </span>
                <span className="text-[10px] text-emerald-500 font-mono tracking-wider font-bold uppercase">Active</span>
              </div>

              {/* Checklist steps */}
              <div className="p-3 border-b border-[#262626] space-y-2">
                {steps.map(step => (
                  <div key={step.id} className="flex items-center gap-2.5 text-[11px] font-semibold">
                    {step.status === 'done' && (
                      <span className="w-4 h-4 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center text-[10px]">✓</span>
                    )}
                    {step.status === 'active' && (
                      <span className="w-4 h-4 rounded-full bg-[#FF6B00]/20 text-[#FF6B00] flex items-center justify-center text-[9px] animate-spin">⟳</span>
                    )}
                    {step.status === 'queued' && (
                      <span className="w-4 h-4 rounded-full bg-[#222] text-[#555] flex items-center justify-center text-[9px]">•</span>
                    )}
                    <span className={step.status === 'done' ? 'text-[#888]' : step.status === 'active' ? 'text-white' : 'text-[#444]'}>
                      {step.title}
                    </span>
                  </div>
                ))}
              </div>

              {/* Chat timeline logs */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin">
                {ideChat.map((chat, idx) => (
                  <div key={idx} className="p-2.5 bg-[#1b1b1b]/80 rounded-lg text-[11.5px] leading-relaxed text-[#aaa] border border-[#222]">
                    {chat}
                  </div>
                ))}
              </div>

              {/* Chat Input iteration */}
              <form onSubmit={handleSendIdeChat} className="p-3 border-t border-[#262626] flex items-center gap-1.5 bg-[#111]">
                <input 
                  type="text"
                  value={ideInput}
                  onChange={(e) => setIdeInput(e.target.value)}
                  placeholder="Iterate app design..."
                  className="flex-1 bg-[#1a1a1a] border border-[#2a2a2a] text-xs text-white p-2 rounded focus:outline-none focus:border-[#FF6B00] placeholder-[#555]"
                />
                <button type="submit" className="p-2 bg-[#FF6B00] text-white rounded hover:bg-[#e65a00] flex items-center justify-center">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}

          {/* Toggle Button Left */}
          <button 
            onClick={() => setLeftPanelOpen(!leftPanelOpen)}
            className="w-4 bg-[#181818] border-r border-[#262626] hover:bg-[#222] text-[#666] hover:text-white flex items-center justify-center transition-colors text-xs"
            title="Toggle build details panel"
          >
            {leftPanelOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {/* Panel 2: Workspace Directory & Code Editor (Middle) */}
          {midPanelOpen && (
            <div className="w-64 bg-[#161616] border-r border-[#262626] flex flex-col flex-shrink-0">
              <div className="p-3.5 border-b border-[#262626] text-xs font-bold text-[#888] uppercase tracking-wide flex justify-between items-center">
                <span>Filetree directories</span>
                <span className="text-[10px] text-[#FF6B00] font-mono">Writing...</span>
              </div>

              <div className="p-2 space-y-1">
                {files.map(f => {
                  const selected = activeFile === f.name;
                  return (
                    <button
                      key={f.name}
                      onClick={() => setActiveFile(f.name)}
                      className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-xs font-semibold text-left transition-all ${
                        selected 
                          ? 'bg-[#FF6B00]/10 text-white' 
                          : 'text-[#888] hover:text-white hover:bg-[#222]'
                      }`}
                    >
                      <FileCode className={`w-4 h-4 ${selected ? 'text-[#FF6B00]' : 'text-[#666]'}`} />
                      <span className="truncate flex-1">{f.name}</span>
                      
                      {f.status === 'done' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Compiled" />
                      )}
                      {f.status === 'writing' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-pulse" title="Writing Code..." />
                      )}
                      {f.status === 'queued' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#444]" title="In Queue" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Code display screen */}
              <div className="flex-1 bg-[#090909] border-t border-[#262626] overflow-auto p-4">
                <div className="text-[10px] text-[#555] font-mono mb-2">// Reading: {activeFile}</div>
                <div className="space-y-0.5 select-text">
                  {highlightCode(currentFileObj.code)}
                </div>
              </div>
            </div>
          )}

          {/* Toggle Button Middle */}
          <button 
            onClick={() => setMidPanelOpen(!midPanelOpen)}
            className="w-4 bg-[#181818] border-r border-[#262626] hover:bg-[#222] text-[#666] hover:text-white flex items-center justify-center transition-colors text-xs"
            title="Toggle File and Code Editor"
          >
            {midPanelOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {/* Panel 3: Live Compiled Preview frame with interactive To Do (Right) */}
          <div className="flex-1 flex flex-col bg-[#111] overflow-hidden">
            {/* Topbar inside IDE preview */}
            <div className="px-4 py-2 border-b border-[#262626] flex items-center justify-between text-xs text-[#888]">
              <div className="flex bg-[#222] p-1 rounded-lg">
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-3 py-1.5 rounded-md font-bold text-[11px] transition-all ${
                    activeTab === 'preview' 
                      ? 'bg-[#111111] text-[#FF6B00]' 
                      : 'text-[#888] hover:text-white'
                  }`}
                >
                  Live Preview
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-3 py-1.5 rounded-md font-bold text-[11px] transition-all ${
                    activeTab === 'code' 
                      ? 'bg-[#111111] text-[#FF6B00]' 
                      : 'text-[#888] hover:text-white'
                  }`}
                >
                  Compiled bundle.js
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => showToast('Folder zipped successfully! Check /downloads folder.', 'success')}
                  className="px-2.5 py-1.5 bg-[#222] hover:bg-[#333] text-white hover:text-[#FF6B00] font-bold rounded-lg transition-colors flex items-center gap-1.5"
                  title="Down Code files as ZIP"
                >
                  <Download className="w-3.5 h-3.5" />
                  ZIP Export
                </button>
                <button 
                  onClick={() => showToast('GitHub repository synced in background', 'success')}
                  className="px-2.5 py-1.5 bg-[#222] hover:bg-[#333] text-white hover:text-[#9c5cff] font-bold rounded-lg transition-colors flex items-center gap-1.5"
                  title="Push direct repository changes to GitHub"
                >
                  <Github className="w-3.5 h-3.5" />
                  Push Node
                </button>
                <button
                  onClick={handleDeployToVercel}
                  className="px-3.5 py-1.5 bg-[#FF6B00] hover:bg-[#e65a00] text-white font-extrabold rounded-lg hover:shadow-lg transition-all flex items-center gap-1.5"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  Deploy
                </button>
                <button 
                  onClick={() => setScreen('A')}
                  className="p-1.5 rounded-lg bg-[#222] text-[#888] hover:text-white font-bold inline-flex items-center"
                  title="Back to prompt screen"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Stage frame Container */}
            <div className="flex-1 p-5 overflow-y-auto bg-[#1b1b1b] flex items-center justify-center">
              {activeTab === 'preview' ? (
                // Simulated live rendered Sandbox frame
                <div className="w-full max-w-md bg-[#ffffff] text-black shadow-2xl rounded-2xl overflow-hidden p-6 select-text flex flex-col font-sans">
                  
                  {/* To Do layout header */}
                  <div className="flex items-center justify-between border-b pb-3 mb-4 select-text">
                    <div>
                      <h3 className="text-base font-extrabold text-[#111111] select-text">My Compiled To-Do App</h3>
                      <p className="text-[10px] text-[#888] font-bold select-text tracking-wide uppercase mt-0.5">
                        Interactive sandbox • {sandboxTasks.length} tasks
                      </p>
                    </div>
                    <span className="bg-[#FF6B00] text-white text-[10px] px-2 py-0.5 rounded-full font-bold select-none shadow">
                      React Live
                    </span>
                  </div>

                  {/* Sandbox list */}
                  <div className="space-y-2 mb-4 select-text max-h-56 overflow-y-auto pr-1">
                    {sandboxTasks.map(t => (
                      <div 
                        key={t.id}
                        onClick={() => handleToggleSandboxTask(t.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                          t.completed 
                            ? 'bg-neutral-50/50 border-neutral-100' 
                            : 'bg-white border-neutral-200 hover:border-neutral-350 shadow-sm'
                        }`}
                      >
                        <input 
                          type="checkbox" 
                          checked={t.completed}
                          onChange={() => {}} // handled by outer onClick
                          className="w-4 h-4 rounded text-[#FF6B00] focus:ring-[#FF6B00] accent-[#FF6B00] cursor-pointer"
                        />
                        <span className={`text-[12.5px] select-text flex-1 ${
                          t.completed ? 'line-through text-neutral-400 font-medium' : 'text-neutral-800 font-semibold'
                        }`}>
                          {t.text}
                        </span>

                        <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded tracking-wide uppercase ${
                          t.priority === 'High' 
                            ? 'bg-red-50 text-red-600 border border-red-100' 
                            : t.priority === 'Medium' 
                            ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                            : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                        }`}>
                          {t.priority}
                        </span>

                        <button 
                          onClick={(e) => handleDeleteSandboxTask(t.id, e)}
                          className="text-neutral-300 hover:text-red-500 p-1 rounded-md transition-colors"
                          title="Delete"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}

                    {sandboxTasks.length === 0 && (
                      <div className="text-center py-6 text-neutral-400 select-none">
                        <span className="block text-2xl">📋</span>
                        <span className="text-[11px] font-bold mt-1 block">Task slate is empty! Create tasks below.</span>
                      </div>
                    )}
                  </div>

                  {/* Sandbox Create input forms */}
                  <form onSubmit={handleCreateSandboxTask} className="border-t pt-4 space-y-3">
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={newTaskText}
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add tasks to live state..."
                        className="flex-1 text-[12.5px] border border-neutral-200 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#FF6B00] text-black"
                      />
                      <button 
                        type="submit"
                        className="px-4 py-2 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-[12.5px] font-extrabold rounded-xl transition-all shadow-md active:scale-95"
                      >
                        + Create
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold text-[#777] uppercase tracking-wider">Set Priority</span>
                      <div className="flex bg-neutral-100 rounded-lg p-0.5 border">
                        {(['High', 'Medium', 'Low'] as const).map(prio => {
                          const isSel = newTaskPriority === prio;
                          return (
                            <button
                              key={prio}
                              type="button"
                              onClick={() => setNewTaskPriority(prio)}
                              className={`text-[10px] font-extrabold px-2.5 py-1 rounded transition-all uppercase tracking-wide ${
                                isSel 
                                  ? prio === 'High' ? 'bg-red-500 text-white shadow-sm' : prio === 'Medium' ? 'bg-amber-500 text-white shadow-sm' : 'bg-emerald-500 text-white shadow-sm'
                                  : 'text-neutral-500 hover:text-neutral-900'
                              }`}
                            >
                              {prio}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </form>

                </div>
              ) : (
                // Show raw compiled file bundles source mockup
                <div className="w-full max-w-xl h-96 bg-[#090909] border border-[#2a2a2a] rounded-xl p-4 font-mono text-[11px] text-emerald-400 overflow-auto scrollbar-thin select-text">
                  <div className="text-[#555] mb-2 font-bold select-none">// webpack/vite final compiled package output:</div>
                  <pre className="whitespace-pre">{`/* Compiled bundle.js (Masidy compiler outputs) */
!function(e){var t={};function n(r){if(t[r])return t[r].exports;var o=t[r]={i:r,l:!1,exports:{}};return e[r].call(o.exports,o,o.exports,n),o.l=!0,o.exports}
n.m=e,n.c=t,n.d=function(e,t,r){n.o(e,t)||Object.defineProperty(e,t,{enumerable:!0,get:r})},
n.r=function(e){"undefined"!=typeof Symbol&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(e,"__esModule",{value:!0})},

/* React component state hooks definitions loaded */
var TodoManager = function(){
  var state = useState([
    { id: 't1', text: 'Design platform mockup', priority: 'High', completed: true },
    { id: 't2', text: 'Configure webhooks', priority: 'Medium', completed: false }
  ]);
  return React.createElement('main', {className: 'todo-box'}, 
    React.createElement('h1', null, 'Task Manager')
  );
};

console.log("App compilation complete. Production server status: 200 OK");
`}</pre>
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
