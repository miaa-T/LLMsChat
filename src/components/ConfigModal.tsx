import React, { useState } from 'react';
import { Settings, X, Key, TestTube, CheckCircle, XCircle, Loader, FileText, ArrowRight, Users, BookOpen, Zap } from 'lucide-react';
import { APIConfig } from '../types';
import { LLMOrchestrator } from '../services/orchestrator';

interface ConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: APIConfig;
  onSave: (config: APIConfig) => void;
}

interface TestResult {
  status: 'idle' | 'testing' | 'success' | 'error';
  message?: string;
}

export const ConfigModal: React.FC<ConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave
}) => {
  const [formData, setFormData] = useState<APIConfig>(config);
  const [testResult, setTestResult] = useState<TestResult>({ status: 'idle' });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const testConnection = async () => {
    setTestResult({ status: 'testing', message: undefined });
    const orchestrator = new LLMOrchestrator(formData);
    const result = await orchestrator.testConnection();
    setTestResult({
      status: result.error ? 'error' : 'success',
      message: result.error || `Connection successful! Ready for advanced research development with ${formData.provider === 'anthropic' ? 'Anthropic Claude' : 'OpenRouter'} models.`
    });
  };

  const renderTestButton = () => {
    const isDisabled = !formData.apiKey;
    return (
      <button
        type="button"
        onClick={testConnection}
        disabled={isDisabled || testResult.status === 'testing'}
        className={`
          flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all
          ${isDisabled 
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : testResult.status === 'success'
            ? 'bg-green-100 text-green-700 hover:bg-green-200'
            : testResult.status === 'error'
            ? 'bg-red-100 text-red-700 hover:bg-red-200'
            : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
          }
        `}
      >
        {testResult.status === 'testing' ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : testResult.status === 'success' ? (
          <CheckCircle className="w-4 h-4" />
        ) : testResult.status === 'error' ? (
          <XCircle className="w-4 h-4" />
        ) : (
          <TestTube className="w-4 h-4" />
        )}
        Test {formData.provider === 'anthropic' ? 'Anthropic' : 'OpenRouter'} Connection
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">LLM API Setup</h2>
        </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-blue-600" />
            <p className="text-sm font-medium text-blue-800">
              <strong>LLM API Provider</strong>
            </p>
          </div>
          <div className="flex gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="provider"
                value="anthropic"
                checked={formData.provider === 'anthropic'}
                onChange={() => setFormData({ ...formData, provider: 'anthropic', apiKey: '' })}
              />
              Anthropic Claude
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="provider"
                value="openrouter"
                checked={formData.provider === 'openrouter'}
                onChange={() => setFormData({ ...formData, provider: 'openrouter', apiKey: '' })}
              />
              OpenRouter
            </label>
          </div>
          {formData.provider === 'anthropic' ? (
            <ol className="text-sm text-blue-700 mt-2 space-y-1 list-decimal list-inside">
              <li>Create an account at <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="underline font-medium">Anthropic Console</a></li>
              <li>Go to <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="underline font-medium">API Keys</a> section</li>
              <li>Create a new API key</li>
              <li>Copy your API key and paste it below</li>
              <li>Test your connection to start using Claude models!</li>
            </ol>
          ) : (
            <ol className="text-sm text-blue-700 mt-2 space-y-1 list-decimal list-inside">
              <li>Create an account at <a href="https://openrouter.ai/" target="_blank" rel="noopener noreferrer" className="underline font-medium">OpenRouter</a></li>
              <li>Go to <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="underline font-medium">API Keys</a> section</li>
              <li>Create a new API key</li>
              <li>Copy your API key and paste it below</li>
              <li>Test your connection to start using OpenRouter models!</li>
            </ol>
          )}
          <div className="mt-3 p-2 bg-blue-100 rounded text-xs text-blue-700">
            <strong>Available Models:</strong> {formData.provider === 'anthropic' ? 'Claude 3 Opus, Sonnet, Haiku, and more.' : 'Anthropic Claude, Llama, Gemini, and more.'}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                {formData.provider === 'anthropic' ? 'Anthropic API Key' : 'OpenRouter API Key'}
              </div>
            </label>
            <div className="space-y-2">
              <input
                type="password"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={formData.provider === 'anthropic' ? 'sk-ant-api-...' : 'org-...'}
              />
              <div className="flex items-center justify-between">
                {renderTestButton()}
                {testResult.message && (
                  <span className={`text-xs ${testResult.status === 'error' ? 'text-red-600' : 'text-green-600'}`}>
                    {testResult.message}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Users className="w-5 h-5" />
              🔬 Enhanced Research Development Team
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full mt-1"></div>
                <div>
                  <span className="font-medium">Dr. Claude-Analyst</span>
                  <p className="text-gray-600">Methodological frameworks, statistical validation, and evidence-based reasoning</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-pink-500 rounded-full mt-1"></div>
                <div>
                  <span className="font-medium">Dr. Claude-Creative</span>
                  <p className="text-gray-600">Innovation, paradigm-shifting approaches, and interdisciplinary connections</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1"></div>
                <div>
                  <span className="font-medium">Dr. Claude-Practical</span>
                  <p className="text-gray-600">Implementation strategies, feasibility analysis, and real-world deployment</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-purple-500 rounded-full mt-1"></div>
                <div>
                  <span className="font-medium">Dr. Claude-Philosopher</span>
                  <p className="text-gray-600">Theoretical foundations, ethical frameworks, and deeper implications</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-2 bg-amber-50 rounded-lg border border-amber-200">
                <div className="w-3 h-3 bg-amber-500 rounded-full mt-1"></div>
                <div>
                  <span className="font-medium text-amber-800">Dr. Claude-Summarizer</span>
                  <p className="text-amber-700 text-xs">
                    <strong>NEW:</strong> Comprehensive deep analysis and synthesis specialist. Performs unlimited-length analysis 
                    of the entire research session to create complete, standalone research documents.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-4">
            <h3 className="font-medium text-amber-800 mb-3 flex items-center gap-2">
              <ArrowRight className="w-5 h-5" />
              📋 Enhanced Progressive Development Process
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-700">
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                  <div>
                    <p className="font-medium">Initial Analysis</p>
                    <p className="text-xs">Core perspectives & foundational insights</p>
                    <p className="text-xs text-amber-600">Each expert provides specialized viewpoint</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                  <div>
                    <p className="font-medium">Cross-Pollination & Synthesis</p>
                    <p className="text-xs">Building on colleagues' insights for novel directions</p>
                    <p className="text-xs text-amber-600">Active referencing & interdisciplinary connections</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                  <div>
                    <p className="font-medium">Integrated Framework Development</p>
                    <p className="text-xs">Detailed methodologies integrating all insights</p>
                    <p className="text-xs text-amber-600">Comprehensive implementation & validation plans</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold">4</div>
                  <div>
                    <p className="font-medium">Complete Research Proposal</p>
                    <p className="text-xs">Publication-ready synthesis of all rounds</p>
                    <p className="text-xs text-amber-600">Grant submission quality with full details</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 p-2 bg-amber-100 rounded-lg">
                  <div className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center text-xs font-bold">📋</div>
                  <div>
                    <p className="font-medium text-amber-800">Comprehensive Deep Analysis</p>
                    <p className="text-xs text-amber-700">Complete synthesis & standalone document</p>
                    <p className="text-xs text-amber-600">Unlimited length analysis with full insights</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              🎯 Enhanced Collaborative Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
              <ul className="space-y-1 list-disc list-inside">
                <li><strong>Full Response Display:</strong> Complete thoughts shown regardless of length</li>
                <li><strong>Progressive Idea Building:</strong> Each round builds on previous insights</li>
                <li><strong>Active Cross-Referencing:</strong> Researchers explicitly reference colleagues</li>
                <li><strong>Comprehensive Synthesis:</strong> Dedicated summarizer creates complete analysis</li>
              </ul>
              <ul className="space-y-1 list-disc list-inside">
                <li><strong>Unlimited Analysis:</strong> No length limits for final comprehensive document</li>
                <li><strong>Deep Thinking:</strong> Summarizer performs thorough analytical processing</li>
                <li><strong>Standalone Document:</strong> Final synthesis stands alone as complete research</li>
                <li><strong>Free AI Models:</strong> Cost-effective research development with quality results</li>
              </ul>
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-medium text-green-800 mb-2">🎯 Enhanced Expected Outcomes</h3>
            <ul className="text-sm text-green-700 space-y-1 list-disc list-inside">
              <li>Comprehensive research methodology with detailed experimental design</li>
              <li>Novel theoretical frameworks emerging from interdisciplinary collaboration</li>
              <li>Detailed implementation roadmap with resource planning and timelines</li>
              <li>Complete research proposal ready for journal submission or grant application</li>
              <li>Ethical considerations and broader societal implications thoroughly addressed</li>
              <li><strong>NEW:</strong> Comprehensive deep analysis document synthesizing entire session</li>
              <li><strong>NEW:</strong> Standalone research document with unlimited detail and insights</li>
              <li><strong>Advanced AI:</strong> Powered by Anthropic Claude models (Opus, Sonnet, Haiku)</li>
            </ul>
          </div>

          <div className="flex gap-3 mt-8">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};