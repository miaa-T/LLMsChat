import React, { useState, useRef, useEffect } from 'react';
import { Send, Settings, FileText, Zap } from 'lucide-react';
import { Message, APIConfig } from '../types';
import { LLMOrchestrator } from '../services/orchestrator';
import { MessageBubble } from './MessageBubble';
import { ConfigModal } from './ConfigModal';

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  // Removed unused currentRound and isSummarizing for dynamic debate
  const [config, setConfig] = useState<APIConfig>({
    provider: 'anthropic',
    apiKey: ''
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const orchestrator = useRef<LLMOrchestrator | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (config.apiKey && config.provider) {
      orchestrator.current = new LLMOrchestrator(config);
    }
  }, [config]);

  const isConfigured = !!config.apiKey && !!config.provider;


  // Dynamic loading message for the next expected response
  const createLoadingMessage = (sender: Message['sender'], round?: number | string): Message => {
    return {
      id: `${Date.now()}-${sender}-loading`,
      content: '',
      sender,
      timestamp: new Date(),
      isLoading: true,
      round: round
    };
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !isConfigured || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue.trim(),
      sender: 'user',
      timestamp: new Date()
    };


    // Show user message and a single loading message for the next expected response
    setMessages(prev => [...prev, userMessage, createLoadingMessage('orchestrator', 0)]);
    setInputValue('');
    setIsLoading(true);

    try {
      const responses = await orchestrator.current!.orchestrateConversation([...messages, userMessage]);
      // The backend now returns a flat, ordered array of responses (orchestrator, persona, ... , summarizer)
      // Remove all loading messages and show the actual responses in order
      const chatMessages: Message[] = [userMessage];
      for (const r of responses) {
        chatMessages.push({
          id: `${Date.now()}-${r.model}-${r.round}`,
          content: r.error || r.content,
          sender: r.model as Message['sender'],
          timestamp: new Date(),
          isLoading: false,
          round: r.round !== undefined && r.round !== null ? r.round : undefined
        });
      }
      setMessages(chatMessages);
      setIsLoading(false);
    } catch (error) {
      console.error('Error orchestrating research development:', error);
      setMessages(prev => prev.filter(msg => !msg.isLoading));
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };


  // No more round descriptions needed for dynamic debate

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">

      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Claude Research Council</h1>
            <p className="text-sm text-gray-500">Dynamic Orchestrator-Driven Research Debate • Anthropic Claude</p>
          </div>
        </div>
        <button
          onClick={() => setIsConfigOpen(true)}
          className={`
            p-3 rounded-xl transition-all duration-200 flex items-center gap-2
            ${isConfigured 
              ? 'bg-green-100 text-green-700 hover:bg-green-200' 
              : 'bg-red-100 text-red-700 hover:bg-red-200 animate-pulse'
            }
          `}
        >
          <Settings className="w-5 h-5" />
          <span className="hidden sm:inline text-sm font-medium">
            {isConfigured ? `${config.provider === 'anthropic' ? 'Anthropic Ready' : 'OpenRouter Ready'}` : 'Setup Required'}
          </span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="p-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl mb-4">
              <Zap className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Dynamic Orchestrator-Driven Research Debate</h2>
            <p className="text-gray-600 mb-6 max-w-4xl">
              Present a research question and watch the Orchestrator dynamically select which expert should speak next, pose follow-up questions, and adapt the debate in real time. The process concludes with a comprehensive AI-Summarizer analysis. <strong>Powered by Anthropic Claude.</strong>
            </p>
            {!isConfigured && (
              <button
                onClick={() => setIsConfigOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-colors font-medium"
              >
                Setup API Key
              </button>
            )}
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="flex gap-3 max-w-5xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isConfigured ? "Present your research question for free AI-powered progressive development + comprehensive synthesis..." : "Setup your API key and provider first..."}
              disabled={!isConfigured || isLoading}
              rows={1}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || !isConfigured || isLoading}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-2xl hover:from-green-600 hover:to-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 font-medium"
          >
            <Send className="w-5 h-5" />
            <span className="hidden sm:inline">
              {isLoading ? 'Developing...' : 'Develop'}
            </span>
          </button>
        </div>
      </div>

      <ConfigModal
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        config={config}
        onSave={setConfig}
      />
    </div>
  );
};