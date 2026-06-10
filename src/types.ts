export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface Thread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface LibraryItem {
  id: string;
  name: string;
  type: 'app' | 'image' | 'video' | 'chat';
  thumbnail: string;
  tags: string[];
  subInfo: string;
  updatedAt: string;
  size?: string;
}

export interface GalleryProject {
  id: string;
  name: string;
  category: 'Featured' | 'Games' | 'Tools' | 'AI' | 'Creative';
  thumbnail: string;
  likes: number;
  forks: number;
  creator: string;
  description: string;
}

export interface PlaySession {
  id: string;
  title: string;
  type: 'chat' | 'code' | 'image' | 'video' | 'speech' | 'grounding';
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  topK: number;
  input: string;
  output: string;
}

export interface IDEFile {
  name: string;
  language: string;
  code: string;
  status: 'done' | 'writing' | 'queued';
}

export interface IDEStep {
  id: number;
  title: string;
  status: 'done' | 'active' | 'queued';
}
