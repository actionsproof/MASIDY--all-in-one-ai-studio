export interface WorkspaceActivity {
  id: string;
  type: 'chat' | 'image' | 'video' | 'app' | 'settings' | 'general';
  text: string;
  time: string;
}

export function logActivity(type: WorkspaceActivity['type'], text: string) {
  const current = localStorage.getItem('masidy_activities');
  const list: WorkspaceActivity[] = current ? JSON.parse(current) : [
    { id: 'act-1', type: 'app', text: 'App bundle "Todo App v2" successfully compiled in IDE workspace', time: '2 hours ago' },
    { id: 'act-2', type: 'image', text: 'Synthesized image asset "Sunset city" using Imagen-3 (16:9)', time: '4 hours ago' },
    { id: 'act-3', type: 'chat', text: 'Generated debounce helper hook layout in fresh thread', time: 'Yesterday' }
  ];
  
  const newItem: WorkspaceActivity = {
    id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    type,
    text,
    time: 'Just now'
  };
  
  localStorage.setItem('masidy_activities', JSON.stringify([newItem, ...list.slice(0, 19)])); // Keep last 20 activities
}
