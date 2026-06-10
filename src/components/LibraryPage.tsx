import React, { useState, useEffect } from 'react';
import { 
  Search, 
  List, 
  Grid as GridIcon, 
  Trash2, 
  Download, 
  ExternalLink, 
  X, 
  Sparkles, 
  FolderOpen,
  CheckSquare,
  Square,
  ChevronRight,
  Archive,
  Maximize2
} from 'lucide-react';
import { LibraryItem } from '../types';

interface LibraryPageProps {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onNavigateToTab: (tab: 'chat' | 'ide') => void;
}

export default function LibraryPage({ showToast, onNavigateToTab }: LibraryPageProps) {
  const [filter, setFilter] = useState<'all' | 'app' | 'image' | 'video' | 'chat'>('all');
  const [search, setSearch] = useState('');
  const [isListView, setIsListView] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sidebarItem, setSidebarItem] = useState<LibraryItem | null>(null);

  const defaultItems: LibraryItem[] = [
    { id: 'lib-1', name: 'Todo Kanban app', type: 'app', thumbnail: '📋', tags: ['Bootstrap', 'React', 'Live'], subInfo: 'Updated 2 hours ago', updatedAt: '2 hours ago', size: '1.2 MB' },
    { id: 'lib-2', name: 'Waterfalls aerial canyons', type: 'video', thumbnail: '🎬', tags: ['Veo-2', 'Aerial', 'HD'], subInfo: 'veo-2 • 5s • 1080p', updatedAt: '4 hours ago', size: '18.4 MB' },
    { id: 'lib-3', name: 'Cyberpunk rainy alleys', type: 'image', thumbnail: '🌅', tags: ['Imagen-3', 'Landscape'], subInfo: 'imagen-3 • 16:9', updatedAt: 'Yesterday', size: '2.8 MB' },
    { id: 'lib-4', name: 'Chat logs of Landing Page design', type: 'chat', thumbnail: '💬', tags: ['Gemini', 'Strategy'], subInfo: 'Chat • 12 log packets', updatedAt: '2 days ago', size: '44 KB' },
    { id: 'lib-5', name: 'Acrylic dynamic stellar splash', type: 'image', thumbnail: '🎨', tags: ['Imagen-3', 'Artistic'], subInfo: 'imagen-3 • 1:1', updatedAt: '3 days ago', size: '1.9 MB' },
    { id: 'lib-6', name: 'Product Landing template', type: 'app', thumbnail: '🛒', tags: ['HTML', 'Tailwind'], subInfo: 'Updated 3 days ago', updatedAt: '3 days ago', size: '890 KB' }
  ];

  const [items, setItems] = useState<LibraryItem[]>(() => {
    const saved = localStorage.getItem('masidy_library');
    return saved ? JSON.parse(saved) : defaultItems;
  });

  useEffect(() => {
    localStorage.setItem('masidy_library', JSON.stringify(items));
  }, [items]);

  // Handle searches and tabs
  const filteredItems = items.filter(item => {
    const matchesTab = filter === 'all' || item.type === filter;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchesTab && matchesSearch;
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map(i => i.id));
    }
  };

  const handleSelectItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      setSelectedIds(prev => [...prev, id]);
    }
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    setItems(prev => prev.filter(i => !selectedIds.includes(i.id)));
    setSelectedIds([]);
    setSidebarItem(null);
    showToast('Involved assets successfully removed from Library', 'info');
  };

  const handleBulkZip = () => {
    if (selectedIds.length === 0) return;
    showToast(`Compiled zip index for ${selectedIds.length} assets download`, 'success');
  };

  const handleOpenAsset = (item: LibraryItem) => {
    if (item.type === 'chat') {
      onNavigateToTab('chat');
    } else if (item.type === 'app') {
      onNavigateToTab('ide');
    } else {
      showToast(`Launching ${item.name} full view`, 'success');
    }
  };

  return (
    <div className="flex h-full overflow-hidden select-none relative bg-[#111] text-white">
      {/* Table Main Area */}
      <div className="flex-1 flex flex-col p-6 overflow-y-auto scrollbar-thin">
        
        {/* Navigation Tabs row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#222] pb-5 gap-4">
          <div className="flex gap-1.5 overflow-x-auto bg-[#161616] border border-[#232323] p-1 rounded-xl">
            {(['all', 'app', 'image', 'video', 'chat'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setFilter(tab);
                  setSelectedIds([]);
                }}
                className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wide transition-all ${
                  filter === tab 
                    ? 'bg-[#FF6B00] text-white' 
                    : 'text-[#888] hover:text-white'
                }`}
              >
                {tab}s
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <div className="flex bg-[#161616] border border-[#232323] p-1 rounded-lg">
              <button 
                onClick={() => setIsListView(false)}
                className={`p-1.5 rounded ${!isListView ? 'bg-[#FF6B00] text-white' : 'text-[#888]'}`}
                title="Grid view"
              >
                <GridIcon className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsListView(true)}
                className={`p-1.5 rounded ${isListView ? 'bg-[#FF6B00] text-white' : 'text-[#888]'}`}
                title="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Toolbar, search buffers */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 my-4">
          <div className="flex-1 relative bg-[#161616] border border-[#222] rounded-xl flex items-center p-2.5 max-w-sm">
            <Search className="w-4 h-4 text-[#444] mr-2" />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search library, tags, sizes..."
              className="bg-transparent border-none text-xs text-white px-1 outline-none w-full placeholder-[#444]"
            />
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleSelectAll}
              className="px-3.5 py-2 hover:bg-[#222] text-[#888] hover:text-white rounded-xl text-xs font-semibold flex items-center gap-2 border border-[#2a2a2a] transition-all"
            >
              {selectedIds.length === filteredItems.length && filteredItems.length > 0 ? (
                <CheckSquare className="w-4 h-4 text-[#FF6B00]" />
              ) : (
                <Square className="w-4 h-4" />
              )}
              Select All
            </button>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 bg-[#FF6B00]/10 border border-[#FF6B00]/40 p-1 px-2.5 rounded-xl text-xs text-[#FF6B00] font-bold animate-pulse">
                <span>{selectedIds.length} items</span>
                
                <button 
                  onClick={handleBulkZip}
                  className="p-1 rounded text-[#888] hover:text-[#FF6B00] hover:bg-[#222]" 
                  title="Export bulk assets as ZIP package"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={handleBulkDelete}
                  className="p-1 rounded text-[#888] hover:text-red-500 hover:bg-[#222]"
                  title="Remove selected"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Display Canvas */}
        {!isListView ? (
          // GRID VIEW
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredItems.map(item => {
              const worksSelected = selectedIds.includes(item.id);
              const isDetailsActive = sidebarItem?.id === item.id;

              return (
                <div 
                  key={item.id}
                  onClick={() => setSidebarItem(item)}
                  className={`bg-[#161616] border rounded-2xl p-4 cursor-pointer relative group transition-all hover:translate-y-[-1px] ${
                    isDetailsActive 
                      ? 'border-[#FF6B00] shadow-xl shadow-[#FF6B00]/5 bg-[#1a1a1a]' 
                      : 'border-[#222] hover:border-[#333]'
                  }`}
                >
                  {/* Select button checkbox */}
                  <button 
                    onClick={(e) => handleSelectItem(item.id, e)}
                    className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity z-10 p-0.5 rounded bg-black/80"
                  >
                    {worksSelected ? (
                      <CheckSquare className="w-4 h-4 text-[#FF6B00]" />
                    ) : (
                      <Square className="w-4 h-4 text-white" />
                    )}
                  </button>

                  <div className="aspect-video bg-black rounded-lg mb-3 flex items-center justify-center text-4xl select-none shadow-inner">
                    {item.thumbnail}
                  </div>

                  <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider ${
                    item.type === 'app' ? 'bg-[#FF6B00]/10 text-[#FF6B00]' :
                    item.type === 'image' ? 'bg-emerald-500/10 text-emerald-500' :
                    item.type === 'video' ? 'bg-[#7086ff]/10 text-[#7186ff]' :
                    'bg-[#888]/10 text-[#888]'
                  }`}>
                    {item.type}
                  </span>

                  <h5 className="text-xs font-bold text-white mt-2 truncate">{item.name}</h5>
                  <p className="text-[10px] text-[#555] font-semibold tracking-wide truncate mt-0.5">{item.subInfo}</p>
                  
                  {/* Tags strip */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {item.tags.map(t => (
                      <span key={t} className="bg-[#242424] text-[9px] px-1.5 py-0.5 rounded text-[#888]">{t}</span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          // LIST VIEW
          <div className="bg-[#161616] border border-[#222] rounded-2xl overflow-hidden shadow-xl">
            <div className="grid grid-cols-12 px-4 py-3 border-b border-[#222] text-[10px] font-mono font-bold text-[#555] tracking-wider uppercase">
              <span className="col-span-1">Sel</span>
              <span className="col-span-5">Name & Category</span>
              <span className="col-span-2">Type</span>
              <span className="col-span-2">Size</span>
              <span className="col-span-2 text-right">Updated</span>
            </div>

            <div className="divide-y divide-[#222]/60">
              {filteredItems.map(item => {
                const worksSelected = selectedIds.includes(item.id);
                const isDetailsActive = sidebarItem?.id === item.id;

                return (
                  <div 
                    key={item.id}
                    onClick={() => setSidebarItem(item)}
                    className={`grid grid-cols-12 items-center px-4 py-3.5 cursor-pointer text-xs select-none transition-colors ${
                      isDetailsActive ? 'bg-[#FF6B00]/10' : 'hover:bg-[#1a1a1a]'
                    }`}
                  >
                    <button 
                      onClick={(e) => handleSelectItem(item.id, e)}
                      className="col-span-1 text-[#666]"
                    >
                      {worksSelected ? (
                        <CheckSquare className="w-4 h-4 text-[#FF6B00]" />
                      ) : (
                        <Square className="w-4 h-4 hover:text-white" />
                      )}
                    </button>

                    <div className="col-span-5 flex items-center gap-3 font-semibold text-white">
                      <span className="text-xl">{item.thumbnail}</span>
                      <span className="truncate">{item.name}</span>
                    </div>

                    <span className="col-span-2 uppercase font-mono text-[10px] font-bold text-[#aaa]">{item.type}</span>
                    <span className="col-span-2 font-mono text-[11px] text-[#888]">{item.size || 'N/A'}</span>
                    <span className="col-span-2 text-right text-[10.5px] text-[#555] font-semibold">{item.subInfo.split('•')[0]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-[#222] rounded-3xl mt-6">
            <Archive className="w-10 h-10 text-[#444] mb-3" />
            <h5 className="text-xs font-bold text-[#aaaaaa]">Workspace folder is empty</h5>
            <p className="text-[11px] text-[#555] max-w-sm mt-1">Try resetting search filters or build/generate assets in other tabs.</p>
          </div>
        )}

      </div>

      {/* Specifications Slide-in Panel (Right) */}
      {sidebarItem && (
        <div className="w-80 bg-[#161616] border-l border-[#2a2a2a] flex flex-col overflow-y-auto p-5 space-y-6 flex-shrink-0 animate-in slide-in-from-right duration-200 shadow-3xl">
          <div className="flex items-center justify-between border-b border-[#222] pb-3">
            <h4 className="text-xs font-extrabold uppercase font-mono text-[#FF6B00] tracking-wider">Properties Dashboard</h4>
            <button 
              onClick={() => setSidebarItem(null)}
              className="p-1 rounded-md text-[#616161] hover:text-white hover:bg-[#222] transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="aspect-video bg-black rounded-xl flex items-center justify-center text-6xl shadow-inner">
            {sidebarItem.thumbnail}
          </div>

          <div className="space-y-4">
            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#777] block">Asset Title</span>
              <span className="text-sm font-bold text-white block mt-1">{sidebarItem.name}</span>
            </div>

            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#777] block">Category specs</span>
              <span className="text-xs text-[#aaa] block mt-1 uppercase font-mono">{sidebarItem.type} file ({sidebarItem.size || 'Unknown size'})</span>
            </div>

            <div>
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#777] block">Metadata Tags</span>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {sidebarItem.tags.map(t => (
                  <span key={t} className="bg-black/90 p-1.5 text-[9.5px] font-semibold text-[#888] rounded-md">{t}</span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#222] space-y-2.5">
              <button
                onClick={() => handleOpenAsset(sidebarItem)}
                className="w-full py-2.5 bg-[#FF6B00] hover:bg-[#e65a00] text-white text-xs font-bold font-mono tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#FF6B00]/10"
              >
                <ExternalLink className="w-4 h-4" />
                Launch Asset Workspace
              </button>
              
              <button
                onClick={() => {
                  setItems(prev => prev.filter(i => i.id !== sidebarItem.id));
                  setSidebarItem(null);
                  showToast('Asset deleted from drive.', 'info');
                }}
                className="w-full py-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-xs font-bold font-mono tracking-wider rounded-xl transition-all flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Purge Asset Permanent
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
