import { Message, LLMResponse, APIConfig } from '../types';

/**
 * LLM Orchestrator Service
 * Manages communication with the backend API for research development sessions
 */
export class LLMOrchestrator {
  private config: APIConfig;
  private baseURL: string;

  constructor(config: APIConfig) {
    this.config = config;
    this.baseURL = '/api';
  }

  /**
   * Orchestrate a complete research development conversation
   * @param messages - Array of conversation messages
   * @returns Promise<LLMResponse[]> - Array of AI responses
   */
  async orchestrateConversation(messages: Message[]): Promise<LLMResponse[]> {
    try {
      const response = await fetch(`${this.baseURL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          config: this.config
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      return data.responses;
    } catch (error) {
      console.error('Orchestration error:', error);
      
      // Return error responses for all personalities
      return [
        {
          model: 'analyst',
          content: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        {
          model: 'creative',
          content: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        {
          model: 'practical',
          content: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        {
          model: 'philosopher',
          content: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        {
          model: 'summarizer',
          content: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      ];
    }
  }

  /**
   * Test API connection
   * @returns Promise<LLMResponse> - Test result
   */
  async testConnection(): Promise<LLMResponse> {
    try {
      const endpoint = this.config.provider === 'anthropic' ? '/test/anthropic' : '/test/openrouter';
      
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config: this.config
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      return {
        model: this.config.provider,
        content: '',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}