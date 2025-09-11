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
  planner: 'bg-red-500 border-red-200',
  user: 'bg-gray-600 border-gray-200'
} as const;

const modelNames = {
  orchestrator: 'Orchestrator',
  analyst: 'Dr. Claude-Analyst',
  creative: 'Dr. Claude-Creative',
  practical: 'Dr. Claude-Practical',
  philosopher: 'Dr. Claude-Philosopher',
  summarizer: 'Dr. Claude-Summarizer',
  planner: 'Dr. Claude-Planner',
  user: 'You'
} as const;

const modelIcons = {
  orchestrator: Bot,
  analyst: BarChart3,
  creative: Palette,
  practical: Wrench,
  philosopher: BookOpen,
  summarizer: FileText,
  planner: FileText,
  user: User
} as const;

const roundLabels = {
  'opening': 'Session Opening',
  'initial': 'Initial Analysis',
  'summary': 'Comprehensive Analysis',
  'plan': 'Technical Planning'
} as const;

const roundDescriptions = {
  'opening': 'Setting the foundation and scope for collaborative research',
  'initial': 'Core perspectives & foundational insights from all experts',
  'summary': 'Deep analysis and synthesis of entire research development session',
  'plan': 'Technical implementation roadmap and experimentation plan'
} as const;

/**
 * Get round label for dynamic rounds
 */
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
  
  return `Round ${roundStr}`;
};

/**
 * Get round description for dynamic rounds
 */
const getDynamicRoundDescription = (round: string | number) => {
  const roundStr = String(round);
  
  if (roundStr.startsWith('manage-')) {
    return 'Orchestrator evaluating progress and directing next steps';
  }
  
  if (roundStr.startsWith('dynamic-')) {
    return 'Expert response building on orchestrator guidance';
  }
  
  return 'Expert analysis and insights';
};

/**
 * Get round-specific styling
 */
const getRoundColor = (round: number | string) => {
  const roundStr = String(round);
  
  const colors = {
    'opening': 'bg-cyan-100 text-cyan-700 border-cyan-200',
    'initial': 'bg-blue-100 text-blue-700 border-blue-200',
    'summary': 'bg-amber-100 text-amber-700 border-amber-200',
    'plan': 'bg-red-100 text-red-700 border-red-200'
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

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const colorClass = modelColors[message.sender];
  const modelName = modelNames[message.sender];
  const IconComponent = modelIcons[message.sender];

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`max-w-5xl ${isUser ? 'order-2' : 'order-1'}`}>
        <div className="flex items-center gap-2 mb-2">
          {!isUser && IconComponent && (
            <div className={`p-1.5 rounded-lg ${colorClass}`}>
              <IconComponent className="w-4 h-4 text-white" />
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
        
        <div
          className={`
            px-5 py-4 rounded-2xl shadow-sm
            ${isUser 
              ? 'bg-gray-600 text-white rounded-br-md' 
              : (() => {
                  if (typeof colorClass === 'string' && colorClass.split(' ').length > 1) {
                    return `bg-white border-2 ${colorClass.split(' ')[1]} rounded-bl-md`;
                  } else {
                    return 'bg-white border-2 border-gray-200 rounded-bl-md';
                  }
                })()
            }
          `}
        >
          {message.isLoading ? (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader className="w-4 h-4 animate-spin" />
              <span className="text-sm">Processing research development...</span>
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