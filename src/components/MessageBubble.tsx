import React from 'react';
import { Bot, User, Loader, BarChart3, Palette, Wrench, BookOpen, FileText } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const modelColors = {
  orchestrator: 'bg-cyan-500 border-cyan-200',
  analyst: 'bg-blue-500 border-blue-200',
  creative: 'bg-pink-500 border-pink-200', 
  practical: 'bg-green-500 border-green-200',
  philosopher: 'bg-purple-500 border-purple-200',
  summarizer: 'bg-amber-500 border-amber-200',
  user: 'bg-gray-600 border-gray-200'
} as const;

const modelNames = {
  orchestrator: 'Orchestrator',
  analyst: 'Dr. Claude-Analyst',
  creative: 'Dr. Claude-Creative',
  practical: 'Dr. Claude-Practical',
  philosopher: 'Dr. Claude-Philosopher',
  summarizer: 'Dr. Claude-Summarizer',
  user: 'You'
} as const;

const modelIcons = {
  orchestrator: Bot,
  analyst: BarChart3,
  creative: Palette,
  practical: Wrench,
  philosopher: BookOpen,
  summarizer: FileText,
  user: User
} as const;

const roundLabels = {
  'opening': 'Session Opening',
  'initial': 'Initial Analysis',
  'summary': 'Comprehensive Deep Analysis',
  // Dynamic round patterns will be handled in the component
} as const;

const roundDescriptions = {
  'opening': 'Setting the foundation and scope for collaborative research',
  'initial': 'Core perspectives & foundational insights from all experts',
  'summary': 'Deep analysis and synthesis of entire research development session',
  // Dynamic round descriptions will be generated based on round type
} as const;

// Helper function to get round label for dynamic rounds
const getDynamicRoundLabel = (round: string | number) => {
  const roundStr = String(round);
  
  if (roundStr.startsWith('manage-')) {
    const roundNum = roundStr.split('-')[1];
    return `Flow Management ${roundNum}`;
  }
  
  if (roundStr.startsWith('dynamic-')) {
    const roundNum = roundStr.split('-')[1];
    return `Dynamic Response ${roundNum}`;
  }
  
  // Legacy numeric rounds for backward compatibility
  const legacyRounds: Record<string, string> = {
    '1': 'Initial Analysis',
    '2': 'Synthesis & Cross-Pollination',
    '3': 'Framework Development',
    '4': 'Complete Research Proposal',
  };
  return legacyRounds[roundStr] || `Round ${roundStr}`;
};

// Helper function to get round description for dynamic rounds
const getDynamicRoundDescription = (round: string | number) => {
  const roundStr = String(round);
  
  if (roundStr.startsWith('manage-')) {
    return 'Orchestrator evaluating progress and directing next steps';
  }
  
  if (roundStr.startsWith('dynamic-')) {
    return 'Expert response building on orchestrator guidance';
  }
  
  // Legacy descriptions for backward compatibility
  const legacyDescriptions: Record<string, string> = {
    '1': 'Core perspectives & foundational insights',
    '2': 'Building on colleagues\' insights to develop novel directions',
    '3': 'Detailed methodologies integrating all previous insights',
    '4': 'Publication-ready proposal synthesizing all rounds',
  };
  return legacyDescriptions[roundStr] || 'Expert analysis and insights';
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const colorClass = modelColors[message.sender];
  const modelName = modelNames[message.sender];
  const IconComponent = modelIcons[message.sender];

  const getRoundColor = (round: number | string) => {
    const roundStr = String(round);
    
    const colors = {
      'opening': 'bg-cyan-100 text-cyan-700 border-cyan-200',
      'initial': 'bg-blue-100 text-blue-700 border-blue-200',
      'summary': 'bg-amber-100 text-amber-700 border-amber-200',
      // Legacy numeric rounds
      1: 'bg-blue-100 text-blue-700 border-blue-200',
      2: 'bg-green-100 text-green-700 border-green-200', 
      3: 'bg-purple-100 text-purple-700 border-purple-200',
      4: 'bg-red-100 text-red-700 border-red-200',
    } as const;
    
    // Handle dynamic rounds
    if (roundStr.startsWith('manage-')) {
      return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    }
    
    if (roundStr.startsWith('dynamic-')) {
      return 'bg-teal-100 text-teal-700 border-teal-200';
    }
    
    return colors[round as keyof typeof colors] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`max-w-5xl ${isUser ? 'order-2' : 'order-1'}`}>
        <div className="flex items-center gap-2 mb-2">
          {!isUser && IconComponent && (
            <div className={`p-1.5 rounded-lg ${colorClass}`}>
              {typeof IconComponent === 'function' ? <IconComponent className="w-4 h-4 text-white" /> : null}
            </div>
          )}
          <span className="text-sm font-medium text-gray-700">{modelName}</span>
          {message.round && (
            <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getRoundColor(message.round)}`}>
              <div className="flex items-center gap-1">
                <span className="font-bold">
                  {roundLabels[message.round as keyof typeof roundLabels] || getDynamicRoundLabel(message.round)}
                </span>
                <span className="hidden sm:inline">
                  • {roundDescriptions[message.round as keyof typeof roundDescriptions] || getDynamicRoundDescription(message.round)}
                </span>
              </div>
            </div>
          )}
          <span className="text-xs text-gray-500">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          {isUser && (
            <div className={`p-1.5 rounded-lg ${colorClass}`}>
              <IconComponent className="w-4 h-4 text-white" />
            </div>
          )}
        </div>
        
        {message.round && !isUser && (
          <div className="mb-3 text-xs text-gray-600 italic bg-gray-50 p-2 rounded-lg">
            <strong>Focus:</strong> {roundDescriptions[message.round as keyof typeof roundDescriptions]}
            {message.round !== 'summary' && typeof message.round === 'number' && message.round > 1 && (
              <div className="mt-1 text-blue-600">
                <strong>Building on:</strong> Previous insights from all team members
              </div>
            )}
            {message.round === 'summary' && (
              <div className="mt-1 text-amber-600">
                <strong>Analyzing:</strong> Complete 4-round collaborative research development session
              </div>
            )}
          </div>
        )}
        
        <div
          className={`
            px-5 py-4 rounded-2xl shadow-sm
            ${isUser 
              ? 'bg-gray-600 text-white rounded-br-md' 
              : (() => {
                  // Safely handle colorClass
                  if (typeof colorClass === 'string' && colorClass.split(' ').length > 1) {
                    return `bg-white border-2 ${colorClass.split(' ')[1]} rounded-bl-md`;
                  } else {
                    // Fallback if colorClass is undefined or not as expected
                    return 'bg-white border-2 border-gray-200 rounded-bl-md';
                  }
                })()
            }
          `}
        >
          {message.isLoading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader className="w-4 h-4 animate-spin" />
              <span className="text-sm">
                {message.round === 1 && 'Analyzing research question & providing initial perspective...'}
                {message.round === 2 && 'Reading colleagues\' insights & synthesizing novel directions...'}
                {message.round === 3 && 'Integrating all insights into detailed frameworks...'}
                {message.round === 4 && 'Finalizing publication-ready research proposal...'}
                {message.round === 'summary' && 'Performing comprehensive deep analysis of entire session...'}
              </span>
            </div>
          ) : (
            <div className={`text-sm leading-relaxed ${isUser ? 'text-white' : 'text-gray-800'}`}>
              {typeof message.content === 'string' && message.content.trim() ? (
                <div className="whitespace-pre-wrap break-words">{message.content}</div>
              ) : (
                <p className="text-red-500 italic">Unable to generate response</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};