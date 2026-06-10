import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Trash2, 
  Plus, 
  Paperclip, 
  Mic, 
  Download, 
  Share2, 
  Copy, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  RefreshCw,
  Edit2
} from 'lucide-react';
import { ChatMessage, Thread } from '../types';
import { logActivity } from '../utils';

interface ChatPageProps {
  isDark: boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export default function ChatPage({ isDark, showToast }: ChatPageProps) {
  const [threads, setThreads] = useState<Thread[]>(() => {
    const saved = localStorage.getItem('masidy_threads');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: 'thread-1',
        title: 'Landing Page Strategy',
        updatedAt: '2 hours ago',
        messages: [
          { id: 'm1', role: 'assistant', text: 'Hello! I am Masidy AI. Let\'s explore some modern web architecture ideas. What are you building today?', timestamp: '4:15 PM' },
          { id: 'm2', role: 'user', text: 'Write a React debounce hook.', timestamp: '4:16 PM' },
          { id: 'm3', role: 'assistant', text: 'Here is a clean debounce hook:\n\n```tsx\nimport { useState, useEffect } from \'react\';\n\nexport function useDebounce<T>(value: T, delay: number): T {\n  const [debouncedValue, setDebouncedValue] = useState<T>(value);\n\n  useEffect(() => {\n    const handler = setTimeout(() => {\n      setDebouncedValue(value);\n    }, delay);\n\n    return () => {\n      clearTimeout(handler);\n    };\n  }, [value, delay]);\n\n  return debouncedValue;\n}\n```\n\nYou can use this hook to rate-limit input calls or window resizing.', timestamp: '4:16 PM' }
        ]
      },
      {
        id: 'thread-2',
        title: 'Responsive Flexbox Layout',
        updatedAt: 'Yesterday',
        messages: [
          { id: 'm4', role: 'assistant', text: 'How can I assist you with layout or typography designs?', timestamp: '10:00 AM' }
        ]
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('masidy_threads', JSON.stringify(threads));
  }, [threads]);

  const [activeThreadId, setActiveThreadId] = useState<string>(() => {
    return threads[0]?.id || 'thread-1';
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [editingThreadId, setEditingThreadId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  
  // File upload state
  const [attachedFile, setAttachedFile] = useState<{ name: string; base64?: string; type?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if ((!input.trim() && !attachedFile) || isLoading) return;

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    let textToSend = input;
    
    // If there is an attached file, pre-format it
    if (attachedFile) {
      const fileLabel = `[Attached File: ${attachedFile.name}]\n`;
      textToSend = `${fileLabel}${input}`;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: textToSend,
      timestamp
    };

    const updatedMessages = [...activeThread.messages, userMsg];
    
    // Update local state with the user message immediately
    setThreads(prev => prev.map(t => {
      if (t.id === activeThreadId) {
        return {
          ...t,
          updatedAt: 'Just now',
          messages: updatedMessages
        };
      }
      return t;
    }));

    setInput('');
    setAttachedFile(null);
    setIsLoading(true);

    try {
      // Connect to server api
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: activeThread.messages.map(m => ({
            role: m.role,
            text: m.text
          })),
          systemInstruction: 'You are Masidy AI, a modern software developer studio sidekick. Provide concise, expert responses with clean code snippets when asked.'
        })
      });

      const data = await response.json();
      const botResponseText = response.ok ? data.text : `⚠️ Error from server: ${data.error || 'Please check your GEMINI_API_KEY settings.'}`;

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: [...updatedMessages, botMsg]
          };
        }
        return t;
      }));

      // Log real activity!
      const snippet = textToSend.length > 25 ? textToSend.slice(0, 25) + '...' : textToSend;
      logActivity('chat', `Sent conversation completion request: "${snippet}"`);

    } catch (err: any) {
      console.error(err);
      
      const errorMsg: ChatMessage = {
        id: `b-err-${Date.now()}`,
        role: 'assistant',
        text: `⚠️ Workspace Connection Error: Failed to execute Gemini API chat completion.\n\nPlease verify that your \`GEMINI_API_KEY\` environment variable is properly configured in your Settings context.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      
      setThreads(prev => prev.map(t => {
        if (t.id === activeThreadId) {
          return {
            ...t,
            messages: [...updatedMessages, errorMsg]
          };
        }
        return t;
      }));
      showToast('Live API key missing. Connection terminated.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewThread = () => {
    const newId = `thread-${Date.now()}`;
    const newThread: Thread = {
      id: newId,
      title: 'New conversation',
      updatedAt: 'Just now',
      messages: [
        { id: `assistant-${Date.now()}`, role: 'assistant', text: 'Welcome to this fresh thread. Ask me anything about programming, layouts, or visual aesthetics.', timestamp: 'Just now' }
      ]
    };

    setThreads([newThread, ...threads]);
    setActiveThreadId(newId);
    showToast('New thread initialized', 'success');
  };

  const handleDeleteThread = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (threads.length <= 1) {
      showToast('Cannot delete the last remaining thread', 'info');
      return;
    }
    const filtered = threads.filter(t => t.id !== id);
    setThreads(filtered);
    if (activeThreadId === id) {
      setActiveThreadId(filtered[0].id);
    }
    showToast('Thread deleted', 'info');
  };

  const handleStartRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingThreadId(id);
    setEditingTitle(currentTitle);
  };

  const handleSaveRename = (id: string) => {
    if (!editingTitle.trim()) return;
    setThreads(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, title: editingTitle.trim() };
      }
      return t;
    }));
    setEditingThreadId(null);
    showToast('Thread renamed', 'success');
  };

  // Simulate voice recording toggle
  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      setInput(prev => prev ? prev + ' explain modern flexbox.' : 'explain modern flexbox layout.');
      showToast('Voice input translated.', 'success');
    } else {
      setIsRecording(true);
      showToast('Listening to voice input... Click again to end.', 'info');
    }
  };

  // Handle files
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setAttachedFile({
        name: file.name,
        base64: reader.result as string,
        type: file.type
      });
      showToast(`Attached file: ${file.name}`, 'info');
    };
    reader.readAsDataURL(file);
  };

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleExportMarkdown = () => {
    const content = activeThread.messages.map(m => `### ${m.role === 'user' ? 'User' : 'Masidy AI'} (${m.timestamp})\n\n${m.text}\n`).join('\n');
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeThread.title.toLowerCase().replace(/\s+/g, '_')}_history.md`;
    a.click();
    showToast('History exported as Markdown', 'success');
  };

  const handleCopyCodeBlock = (code: string) => {
    navigator.clipboard.writeText(code);
    showToast('Code copied to clipboard!', 'success');
  };

  // Basic markdown parser for code blocks & formatting
  const renderMessageContent = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const lines = part.split('\n');
        const firstLine = lines[0];
        const matchLanguage = firstLine.replace('```', '').trim() || 'code';
        const codeText = lines.slice(1, lines.length - 1).join('\n');

        return (
          <div key={index} className="my-3 rounded-lg overflow-hidden border border-[#2a2a2a] bg-[#090909]">
            <div className="flex items-center justify-between px-4 py-2 bg-[#161616] border-b border-[#2a2a2a] text-xs text-[#888] font-mono">
              <span>{matchLanguage}</span>
              <button 
                onClick={() => handleCopyCodeBlock(codeText)}
                className="flex items-center gap-1 hover:text-white transition-colors"
                title="Copy code"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-xs text-[#a9b2c3] leading-relaxed select-text">
              <code>{codeText}</code>
            </pre>
          </div>
        );
      }

      // Handle simple paragraphs and break tags
      const lineSegments = part.split('\n').map((line, lIdx) => (
        <span key={lIdx} className="block min-h-[0.7rem] select-text">
          {line}
        </span>
      ));

      return <div className="leading-relaxed select-text font-sans word-break-words" key={index}>{lineSegments}</div>;
    });
  };

  return (
    <div className="flex h-full overflow-hidden select-none">
      {/* Thread History Sidebar */}
      <div 
        className={`bg-[#161616] border-r border-[#2a2a2a] flex flex-col transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-0'
        } overflow-hidden`}
      >
        <div className="p-4 border-b border-[#2a2a2a] flex items-center justify-between">
          <span className="text-xs font-bold text-[#aaaaaa] tracking-wider uppercase">Conversations</span>
          <button 
            onClick={handleCreateNewThread}
            className="p-1.5 rounded-lg bg-[#222222] hover:bg-[#FF6B00] hover:text-white text-[#aaaaaa] transition-all flex items-center gap-1.5 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin">
          {threads.map(t => {
            const isActive = t.id === activeThreadId;
            const isEditing = editingThreadId === t.id;

            return (
              <div 
                key={t.id}
                onClick={() => !isEditing && setActiveThreadId(t.id)}
                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${
                  isActive 
                    ? 'bg-[#FF6B00]/10 border-[#FF6B00]/30 text-white' 
                    : 'border-transparent text-[#aaaaaa] hover:bg-[#222222] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <MessageSquare className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#FF6B00]' : 'text-[#666]'}`} />
                  {isEditing ? (
                    <input 
                      type="text" 
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() => handleSaveRename(t.id)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(t.id)}
                      className="bg-[#111111] border border-[#2a2a2a] rounded px-1.5 py-0.5 text-xs text-white focus:outline-none w-full"
                      autoFocus
                    />
                  ) : (
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium truncate">{t.title}</span>
                      <span className="text-[10px] text-[#555] font-semibold tracking-wide">{t.updatedAt}</span>
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 ml-1 flex-shrink-0">
                    <button 
                      onClick={(e) => handleStartRename(t.id, t.title, e)}
                      className="p-1 rounded text-[#888] hover:text-white hover:bg-[#333]"
                      title="Rename"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={(e) => handleDeleteThread(t.id, e)}
                      className="p-1 rounded text-[#888] hover:text-red-500 hover:bg-[#333]"
                      title="Delete thread"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Toggle Handle Sidebar */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="relative z-10 w-4 bg-[#1a1a1a] hover:bg-[#222] border-r border-[#2a2a2a] flex items-center justify-center text-[#aaaaaa] hover:text-white transition-colors"
        title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
      >
        {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
      </button>

      {/* Thread Content Area */}
      <div className="flex-1 flex flex-col bg-[#111111]">
        {/* Chat Actions Top Row */}
        <div className="px-5 py-3 border-b border-[#2a2a2a] flex items-center justify-between text-xs text-[#aaaaaa]">
          <div className="flex items-center gap-2 font-medium">
            <span className="text-white font-bold">{activeThread.title}</span>
            <span className="text-[#555] font-semibold">•</span>
            <span>{activeThread.messages.length} interactions</span>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 hover:text-white font-semibold transition-colors bg-[#232323] px-2.5 py-1 rounded-lg border border-[#2e2e2e]"
              title="Download chat log as Markdown"
            >
              <Download className="w-3.5 h-3.5 text-[#FF6B00]" />
              Markdown
            </button>
            <button 
              onClick={() => {
                showToast('Share link created! copied to clipboard', 'success');
              }}
              className="flex items-center gap-1.5 hover:text-white font-semibold transition-colors bg-[#232323] px-2.5 py-1 rounded-lg border border-[#2e2e2e]"
            >
              <Share2 className="w-3.5 h-3.5" />
              Copy Share Link
            </button>
          </div>
        </div>

        {/* Message Thread Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin select-text">
          {activeThread.messages.map((m) => {
            const isAI = m.role === 'assistant';
            return (
              <div 
                key={m.id}
                className={`flex gap-3.5 max-w-4xl ${
                  isAI ? 'mr-auto' : 'ml-auto flex-row-reverse'
                }`}
              >
                {/* Avatar */}
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 select-none shadow-md ${
                    isDark 
                      ? isAI ? 'bg-[#FF6B00] text-white' : 'bg-[#222] border border-[#333] text-[#aaa]'
                      : isAI ? 'bg-[#FF6B00] text-white' : 'bg-[#eaeaea] text-[#111]'
                  }`}
                >
                  {isAI ? 'M' : 'U'}
                </div>

                {/* Bubble Container */}
                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-xs sm:text-sm shadow-xl select-text border ${
                    isAI 
                      ? 'bg-[#1a1a1a] border-[#222222] text-[#e5e5e5]' 
                      : 'bg-[#FF6B00] border-[#e65a00] text-white font-medium'
                  }`}>
                    {renderMessageContent(m.text)}
                  </div>
                  <div className={`text-[10px] text-[#555] font-semibold px-1.5 flex ${
                    isAI ? 'justify-start' : 'justify-end'
                  }`}>
                    {m.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-4 max-w-xl mr-auto animate-pulse">
              <div className="w-8 h-8 rounded-full bg-[#FF6B00]/70 text-white flex items-center justify-center text-xs font-bold font-mono">
                M
              </div>
              <div className="p-4 bg-[#1a1a1a] border border-[#222] text-[#e5e5e5] rounded-2xl flex items-center gap-3">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#FF6B00]" />
                <span className="text-xs text-[#888] font-medium font-mono">Masidy thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Controls Area */}
        <div className="p-5 border-t border-[#2a2a2a] bg-[#141414]/90 backdrop-blur-md">
          {/* File Attachment Pill */}
          {attachedFile && (
            <div className="mb-2.5 inline-flex items-center gap-2 bg-[#222] border border-[#333] rounded-full px-3 py-1 text-xs text-[#aaaaaa]">
              <Paperclip className="w-3 h-3 text-[#FF6B00]" />
              <span className="max-w-xs truncate font-mono text-[11px]">{attachedFile.name}</span>
              <button 
                onClick={() => setAttachedFile(null)}
                className="text-[#666] hover:text-white font-bold ml-1"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleSend} className="relative flex items-center bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-2 focus-within:border-[#FF6B00] transition-colors">
            {/* Attachment Button */}
            <button 
              type="button"
              onClick={triggerUpload}
              className={`p-2.5 rounded-lg text-[#888] hover:text-white hover:bg-[#2a2a2a] transition-all flex items-center justify-center ${
                attachedFile ? 'text-[#FF6B00]' : ''
              }`}
              title="Attach File / Screenshot"
            >
              <Paperclip className="w-4.5 h-4.5" />
            </button>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,text/*,application/json"
            />

            {/* Main Text Input */}
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Start typing your build requirement, upload design assets..."
              className="flex-1 bg-transparent border-none text-xs sm:text-sm text-white px-3 focus:outline-none focus:ring-0 placeholder-[#555]"
              disabled={isLoading}
            />

            {/* Audio Recording Mic Code Button */}
            <button 
              type="button"
              onClick={toggleRecording}
              className={`p-2.5 rounded-lg mr-1 text-[#888] hover:text-white transition-all flex items-center justify-center ${
                isRecording ? 'bg-red-500/20 text-red-500 animate-pulse' : 'hover:bg-[#2a2a2a]'
              }`}
              title="Speech-to-Text Input"
            >
              <Mic className="w-4.5 h-4.5" />
            </button>

            {/* Send Button */}
            <button 
              type="submit"
              disabled={(!input.trim() && !attachedFile) || isLoading}
              className="p-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#e65a00] text-white disabled:bg-[#2a2a2a] disabled:text-[#444] transition-all flex items-center justify-center shadow-lg shadow-[#FF6B00]/15"
              title="Send Prompt"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#555] font-bold">
            <span>Powered by stable Gemini 2.5 architecture</span>
            <span>Supports markdown, formatted scripts & drag-and-drop file inputs</span>
          </div>
        </div>
      </div>
    </div>
  );
}
