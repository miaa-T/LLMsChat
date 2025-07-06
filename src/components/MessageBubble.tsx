import React from 'react';
import { User, Loader, BarChart3, Palette, Wrench, BookOpen, FileText } from 'lucide-react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

const modelColors = {
  analyst: 'bg-blue-500 border-blue-200',
  creative: 'bg-pink-500 border-pink-200', 
  practical: 'bg-green-500 border-green-200',
  philosopher: 'bg-purple-500 border-purple-200',
  summarizer: 'bg-amber-500 border-amber-200',
  user: 'bg-gray-600 border-gray-200'
} as const;

const modelNames = {
  analyst: 'Dr. Claude-Analyst',
  creative: 'Dr. Claude-Creative',
  practical: 'Dr. Claude-Practical',
  philosopher: 'Dr. Claude-Philosopher',
  summarizer: 'Dr. Claude-Summarizer',
  user: 'You'
} as const;

const modelIcons = {
  analyst: BarChart3,
  creative: Palette,
  practical: Wrench,
  philosopher: BookOpen,
  summarizer: FileText,
  user: User
} as const;

const roundLabels: Record<number | string, string> = {
  1: 'Initial Analysis',
  2: 'Synthesis & Cross-Pollination',
  3: 'Framework Development', 
  4: 'Complete Research Proposal',
  'summary': 'Comprehensive Deep Analysis'
};

const roundDescriptions: Record<number | string, string> = {
  1: 'Core perspectives & foundational insights',
  2: 'Building on colleagues\' insights to develop novel directions',
  3: 'Detailed methodologies integrating all previous insights',
  4: 'Publication-ready proposal synthesizing all rounds',
  'summary': 'Deep analytical thinking and comprehensive synthesis of entire session'
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.sender === 'user';
  const isSummarizer = message.sender === 'summarizer';
  const colorClass = modelColors[message.sender];
  const modelName = modelNames[message.sender];
  const IconComponent = modelIcons[message.sender];

  const getRoundColor = (round: number | string) => {
    if (round === 'summary') {
      return 'bg-amber-100 text-amber-700 border-amber-200';
    }
    const colors: Record<number, string> = {
      1: 'bg-blue-100 text-blue-700 border-blue-200',
      2: 'bg-green-100 text-green-700 border-green-200', 
      3: 'bg-purple-100 text-purple-700 border-purple-200',
      4: 'bg-red-100 text-red-700 border-red-200'
    };
    return colors[round as number] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`${isSummarizer ? 'max-w-full' : 'max-w-5xl'} ${isUser ? 'order-2' : 'order-1'}`}>
        <div className="flex items-center gap-2 mb-2">
          {!isUser && (
            <div className={`p-1.5 rounded-lg ${colorClass}`}>
              <IconComponent className="w-4 h-4 text-white" />
            </div>
          )}
          <span className="text-sm font-medium text-gray-700">{modelName}</span>
          {message.round && (
            <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getRoundColor(message.round)}`}>
              <div className="flex items-center gap-1">
                <span className="font-bold">
                  {message.round === 'summary' ? 'Final Analysis' : `Round ${message.round}`}
                </span>
                <span className="hidden sm:inline">
                  • {roundLabels[message.round]}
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
            <strong>Focus:</strong> {roundDescriptions[message.round]}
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
              : `bg-white border-2 ${colorClass.split(' ')[1]} rounded-bl-md`
            }
            ${isSummarizer ? 'border-4 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50' : ''}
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
            <div className={`text-sm leading-relaxed ${isUser ? 'text-white' : isSummarizer ? 'text-amber-900' : 'text-gray-800'}`}>
              {message.content ? (
                <div className="whitespace-pre-wrap break-words">
                  {isSummarizer && (
                    <div className="mb-4 p-3 bg-amber-100 border border-amber-300 rounded-lg">
                      <h4 className="font-bold text-amber-800 mb-1 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Comprehensive Research Development Analysis
                      </h4>
                      <p className="text-xs text-amber-700">
                        Complete synthesis and deep analysis of the entire 4-round collaborative research session
                      </p>
                    </div>
                  )}
                  {message.content}
                </div>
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