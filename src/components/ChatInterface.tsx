import React, { useState, useRef, useEffect } from 'react';
import { Send, Settings, FileText, Beaker, ArrowRight, BookOpen, Zap } from 'lucide-react';
import { Message, APIConfig } from '../types';
import { LLMOrchestrator } from '../services/orchestrator';
import { MessageBubble } from './MessageBubble';
import { ConfigModal } from './ConfigModal';

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [currentRound, setCurrentRound] = useState<number | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [config, setConfig] = useState<APIConfig>({
    anthropicKey: ''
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
    if (config.anthropicKey) {
      orchestrator.current = new LLMOrchestrator(config);
    }
  }, [config]);

  const isConfigured = config.anthropicKey;

  const createOrchestratorLoadingMessage = (): Message => {
    return {
      id: `${Date.now()}-orchestrator`,
      content: '',
      sender: 'orchestrator',
      timestamp: new Date(),
      isLoading: true,
      round: 0
    };
  };

  const createLoadingMessages = (round: number): Message[] => {
    const baseId = Date.now();
    return [
      {
        id: `${baseId}-analyst-r${round}`,
        content: '',
        sender: 'analyst',
        timestamp: new Date(),
        isLoading: true,
        round: round
      },
      {
        id: `${baseId}-creative-r${round}`,
        content: '',
        sender: 'creative', 
        timestamp: new Date(),
        isLoading: true,
        round: round
      },
      {
        id: `${baseId}-practical-r${round}`,
        content: '',
        sender: 'practical',
        timestamp: new Date(),
        isLoading: true,
        round: round
      },
      {
        id: `${baseId}-philosopher-r${round}`,
        content: '',
        sender: 'philosopher',
        timestamp: new Date(),
        isLoading: true,
        round: round
      }
    ];
  };

  const createSummarizerLoadingMessage = (): Message => {
    return {
      id: `${Date.now()}-summarizer`,
      content: '',
      sender: 'summarizer',
      timestamp: new Date(),
      isLoading: true,
      round: 'summary'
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

    // Create loading messages for orchestrator, all 4 rounds, and summarizer
    const allLoadingMessages = [
      createOrchestratorLoadingMessage(),
      ...createLoadingMessages(1),
      ...createLoadingMessages(2),
      ...createLoadingMessages(3),
      ...createLoadingMessages(4),
      createSummarizerLoadingMessage()
    ];

    setMessages(prev => [...prev, userMessage, ...allLoadingMessages]);
    setInputValue('');
    setIsLoading(true);
    setCurrentRound(1);

    try {
      const responses = await orchestrator.current!.orchestrateConversation([...messages, userMessage]);

      // Handle orchestrator response first
      const orchestratorResponse = responses.find(r => r.model === 'orchestrator');
      if (orchestratorResponse) {
        setMessages(prev => {
          let updated = [...prev];
          const orchestratorIndex = updated.findIndex(msg =>
            msg.isLoading && msg.round === 0 && msg.sender === 'orchestrator'
          );
          if (orchestratorIndex !== -1) {
            updated[orchestratorIndex] = {
              ...updated[orchestratorIndex],
              content: orchestratorResponse.error || orchestratorResponse.content,
              isLoading: false
            };
          }
          return updated;
        });
      }

      // Process responses round by round with visual feedback
      for (let round = 1; round <= 4; round++) {
        setCurrentRound(round);
        const roundResponses = responses.filter(r => r.round === round);
        setMessages(prev => {
          let updated = [...prev];
          roundResponses.forEach((response) => {
            const loadingMsgIndex = updated.findIndex(msg =>
              msg.isLoading && msg.round === round && msg.sender === response.model
            );
            if (loadingMsgIndex !== -1) {
              updated[loadingMsgIndex] = {
                ...updated[loadingMsgIndex],
                content: response.error || response.content,
                isLoading: false
              };
            }
          });
          return updated;
        });
        if (round < 4) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }

      // Now handle the summarizer
      setCurrentRound(null);
      setIsSummarizing(true);
      const summarizerResponse = responses.find(r => r.round === 'summary');
      if (summarizerResponse) {
        setMessages(prev => {
          let updated = [...prev];
          const summarizerIndex = updated.findIndex(msg =>
            msg.isLoading && msg.round === 'summary' && msg.sender === 'summarizer'
          );
          if (summarizerIndex !== -1) {
            updated[summarizerIndex] = {
              ...updated[summarizerIndex],
              content: summarizerResponse.error || summarizerResponse.content,
              isLoading: false
            };
          }
          return updated;
        });
      }

      setCurrentRound(null);
      setIsSummarizing(false);
    } catch (error) {
      console.error('Error orchestrating research development:', error);
      setMessages(prev => prev.filter(msg => !msg.isLoading));
      setCurrentRound(null);
      setIsSummarizing(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getRoundDescription = (round: number) => {
    const descriptions: Record<number, string> = {
      1: "Initial Analysis & Perspectives",
      2: "Cross-Pollination & Novel Synthesis", 
      3: "Integrated Framework Development",
      4: "Complete Research Proposal"
    };
    return descriptions[round];
  };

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
            <p className="text-sm text-gray-500">Progressive Research Development • Free OpenRouter Models • Comprehensive Synthesis</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {currentRound && (
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 rounded-lg">
              <Beaker className="w-4 h-4 animate-pulse" />
              <div className="text-sm">
                <div className="font-medium">Round {currentRound}/4</div>
                <div className="text-xs">{getRoundDescription(currentRound)}</div>
              </div>
            </div>
          )}
          
          {isSummarizing && (
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 rounded-lg">
              <BookOpen className="w-4 h-4 animate-pulse" />
              <div className="text-sm">
                <div className="font-medium">Deep Analysis</div>
                <div className="text-xs">Comprehensive Synthesis</div>
              </div>
            </div>
          )}
          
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
              {isConfigured ? 'Free Models Ready' : 'Setup Required'}
            </span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="p-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-2xl mb-4">
              <Zap className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Free Progressive Research Development</h2>
            <p className="text-gray-600 mb-6 max-w-4xl">
              Present a research question and watch four expert AI researchers engage in a comprehensive 4-round collaborative development process, 
              followed by a dedicated AI-Summarizer that performs deep analysis. <strong>Powered by free OpenRouter models - no API costs!</strong>
              {!isConfigured && " Setup your free OpenRouter API key to get started."}
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-6 max-w-4xl">
              <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                <h3 className="font-semibold text-blue-800 mb-1">📊 Dr. Claude-Analyst</h3>
                <p className="text-sm text-blue-600">Methodological frameworks, statistical validation & evidence-based reasoning</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg border-l-4 border-pink-500">
                <h3 className="font-semibold text-pink-800 mb-1">🎨 Dr. Claude-Creative</h3>
                <p className="text-sm text-pink-600">Innovation, paradigm-shifting approaches & interdisciplinary connections</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
                <h3 className="font-semibold text-green-800 mb-1">🔧 Dr. Claude-Practical</h3>
                <p className="text-sm text-green-600">Implementation strategies, feasibility analysis & real-world deployment</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                <h3 className="font-semibold text-purple-800 mb-1">🤔 Dr. Claude-Philosopher</h3>
                <p className="text-sm text-purple-600">Theoretical foundations, ethical frameworks & deeper implications</p>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-l-4 border-amber-500 rounded-lg mb-6 max-w-4xl">
              <h3 className="font-semibold text-amber-800 mb-1">📋 Dr. Claude-Summarizer</h3>
              <p className="text-sm text-amber-600">
                <strong>NEW:</strong> Comprehensive deep analysis and synthesis of the entire research development session. 
                Performs unlimited-length analysis to create a complete, standalone research document.
              </p>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mb-6 max-w-5xl">
              <h3 className="font-semibold text-green-800 mb-4 text-lg flex items-center gap-2">
                <Zap className="w-5 h-5" />
                🆓 Free AI-Powered Research Development
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-green-700">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                    <div>
                      <p className="font-semibold">Initial Analysis</p>
                      <p className="text-xs mb-1">Core perspectives & foundational insights</p>
                      <p className="text-xs text-green-600">Each expert provides specialized viewpoint</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                    <div>
                      <p className="font-semibold">Cross-Pollination & Synthesis</p>
                      <p className="text-xs mb-1">Building on colleagues' insights for novel directions</p>
                      <p className="text-xs text-green-600">Active referencing & interdisciplinary connections</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                    <div>
                      <p className="font-semibold">Integrated Framework Development</p>
                      <p className="text-xs mb-1">Detailed methodologies integrating all insights</p>
                      <p className="text-xs text-green-600">Comprehensive implementation plans & validation</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">4</div>
                    <div>
                      <p className="font-semibold">Complete Research Proposal</p>
                      <p className="text-xs mb-1">Publication-ready synthesis of all rounds</p>
                      <p className="text-xs text-green-600">Grant submission quality with full details</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-amber-500 text-white rounded-full flex items-center justify-center text-sm font-bold">📋</div>
                    <div>
                      <p className="font-semibold">Comprehensive Deep Analysis</p>
                      <p className="text-xs mb-1">Complete synthesis & standalone document</p>
                      <p className="text-xs text-green-600">Unlimited length analysis with full insights</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-green-100 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                  <ArrowRight className="w-4 h-4" />
                  Free Model Features
                </h4>
                <ul className="text-xs text-green-700 space-y-1 list-disc list-inside">
                  <li><strong>Zero Cost:</strong> Powered by free OpenRouter models (DeepSeek, Gemma 2, Llama 3.2, Phi-3)</li>
                  <li><strong>Progressive Idea Building:</strong> Each round builds on insights from previous rounds</li>
                  <li><strong>Active Cross-Referencing:</strong> Researchers explicitly reference colleagues' contributions</li>
                  <li><strong>Full Response Display:</strong> Complete thoughts displayed regardless of length</li>
                  <li><strong>Comprehensive Synthesis:</strong> Dedicated summarizer creates complete analysis</li>
                  <li><strong>Publication Quality:</strong> Final output ready for academic submission</li>
                </ul>
              </div>
            </div>
            
            {!isConfigured && (
              <button
                onClick={() => setIsConfigOpen(true)}
                className="px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-xl hover:from-green-600 hover:to-blue-600 transition-colors font-medium"
              >
                Setup Free API Key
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
              placeholder={isConfigured ? "Present your research question for free AI-powered progressive development + comprehensive synthesis..." : "Setup free OpenRouter API key first..."}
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