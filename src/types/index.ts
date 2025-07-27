export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'analyst' | 'creative' | 'practical' | 'philosopher' | 'summarizer' | 'orchestrator';
  timestamp: Date;
  isLoading?: boolean;
  round?: number | string;
}

export interface LLMResponse {
  model: string;
  content: string;
  error?: string;
  round?: number | string;
  usedModel?: string;
}

export interface APIConfig {
  provider: 'anthropic' | 'openrouter';
  apiKey: string;
}