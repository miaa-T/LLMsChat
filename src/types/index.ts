/**
 * Core message interface for chat conversations
 */
export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'analyst' | 'creative' | 'practical' | 'philosopher' | 'summarizer' | 'orchestrator' | 'planner';
  timestamp: Date;
  isLoading?: boolean;
  round?: number | string;
}

/**
 * LLM API response interface
 */
export interface LLMResponse {
  model: string;
  content: string;
  error?: string;
  round?: number | string;
  usedModel?: string;
  success?: boolean;
}

/**
 * API configuration interface
 */
export interface APIConfig {
  provider: 'anthropic' | 'openrouter';
  apiKey: string;
}