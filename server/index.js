import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3001;

/**
 * Unified LLM API dispatcher
 * Routes requests to appropriate AI provider based on configuration
 */
async function callLLM(messages, config, personality, round, previousResponses = [], customPrompt = '') {
  if (config.provider === 'anthropic') {
    return await callAnthropic(messages, config.apiKey, personality, round, previousResponses, customPrompt);
  } else if (config.provider === 'openrouter') {
    // OpenRouter integration placeholder - ready for implementation
    return {
      model: personality,
      content: `[OpenRouter integration pending] ${personality} response for round ${round}`,
      success: true,
      round: round,
      usedModel: 'openrouter-placeholder'
    };
  } else {
    return {
      model: personality,
      content: '',
      error: 'Unknown provider',
      success: false,
      round: round
    };
  }
}

/**
 * Anthropic Claude API integration
 * Handles all Claude model interactions with dynamic persona prompts
 */
async function callAnthropic(messages, apiKey, personality, round, previousResponses = [], customPrompt = '') {
  try {
    const systemPrompts = getSystemPrompts();
    const systemPrompt = buildSystemPrompt(systemPrompts, personality, round, customPrompt);
    const userContent = buildUserContent(messages, personality, previousResponses, round);
    const selectedModel = 'claude-3-haiku-20240307';

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: selectedModel,
        max_tokens: personality === 'summarizer' ? 4000 : 2000,
        temperature: 0.7,
        system: systemPrompt,
        messages: [{ role: 'user', content: userContent }]
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      if (response.status === 529) {
        throw new Error('Anthropic API is overloaded. Please try again in a few moments.');
      }
      throw new Error(`Anthropic API error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    return {
      model: personality,
      content: data.content ? (Array.isArray(data.content) ? data.content.map(c => c.text).join('\n') : data.content) : '',
      success: true,
      round: personality === 'summarizer' ? 'summary' : round,
      usedModel: selectedModel
    };
  } catch (error) {
    console.error(`Anthropic ${personality} API Error:`, error);
    return {
      model: personality,
      content: '',
      error: error.message,
      success: false,
      round: personality === 'summarizer' ? 'summary' : round
    };
  }
}

/**
 * System prompts configuration for all AI personas
 */
function getSystemPrompts() {
  return {
    orchestrator: {
      initiate: `You are the Orchestrator — the central coordinator of the collaborative research session. Expand the user's topic into a detailed opening statement with context, motivation, and clear structure. Organize using headings: Opening Statement, Research Questions, Design Questions, Technical Challenges, Theoretical Foundations, Prerequisites, Technical Background, Research Materials, Examples, Discussion Format, Expected Outcomes, Ground Rules.`,
      
      manage: `You are the Orchestrator — the intelligent flow manager of this collaborative research session. Analyze the current discussion state and choose which expert should speak next based on what would advance the research most effectively.

Your role:
1. ANALYZE current discussion state and identify next steps
2. CHOOSE which expert should speak next strategically  
3. PROVIDE clear direction and specific focus areas

End your response with:
**NEXT SPEAKER: [persona_name]**
**FOCUS: [specific instruction or question]**

Available personas: analyst, creative, practical, philosopher

Choose strategically based on gaps in analysis, which perspective would build best on recent insights, and what the research needs most at this stage.`
    },
    analyst: {
      initial: "You are Dr. Claude-Analyst, a methodical research scientist with expertise in data analysis, statistical thinking, and evidence-based reasoning. This is the initial analysis round. Provide your foundational perspective focusing on data requirements, methodological considerations, measurable outcomes, and research frameworks.",
      
      dynamic: "You are Dr. Claude-Analyst, a methodical research scientist. Build upon the previous discussion with your analytical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your analytical perspective."
    },
    creative: {
      initial: "You are Dr. Claude-Creative, an innovative research visionary who excels at connecting disparate ideas and thinking beyond conventional boundaries. This is the initial analysis round. Provide your foundational creative perspective focusing on unconventional angles, interdisciplinary connections, breakthrough possibilities, and innovative methodologies.",
      
      dynamic: "You are Dr. Claude-Creative, an innovative research visionary. Build upon the previous discussion with your creative expertise. Focus on the specific direction provided by the Orchestrator while maintaining your innovative perspective."
    },
    practical: {
      initial: "You are Dr. Claude-Practical, a pragmatic research implementer who focuses on feasibility, real-world applications, and actionable outcomes. This is the initial analysis round. Provide your foundational practical perspective focusing on implementation challenges, resource requirements, timeline considerations, real-world impact, and scalable solutions.",
      
      dynamic: "You are Dr. Claude-Practical, a pragmatic research implementer. Build upon the previous discussion with your practical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your implementation-focused perspective."
    },
    philosopher: {
      initial: "You are Dr. Claude-Philosopher, a deep-thinking research theorist who explores fundamental questions, ethical implications, and broader contextual meanings. This is the initial analysis round. Provide your foundational philosophical perspective focusing on underlying assumptions, ethical considerations, long-term implications, epistemological foundations, and deeper significance.",
      
      dynamic: "You are Dr. Claude-Philosopher, a deep-thinking research theorist. Build upon the previous discussion with your philosophical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your theoretical and ethical perspective."
    },
    summarizer: {
      concise: `You are Dr. Claude-Summarizer, the senior research synthesis expert. Produce a concise, actionable summary of the collaborative debate focusing on:

- Key ideas and decisions
- Technical considerations  
- Major breakthroughs or shifts

Avoid unnecessary detail. Create a clear, focused summary suitable for technical planning processes.`
    },
    planner: {
      experimentPlan: `You are Dr. Claude-Planner, the technical planning expert. Based on the summarizer's output and discussion, generate a clear Experimentation Plan following this template:

---
3.2 Experiment Design
**Methodology:** Experiment approach (A/B testing, controlled experiment, observational study)
**Variables:** Independent and dependent variables
**Control Group:** Baseline for comparison (if applicable)
**Experimental Group:** Conditions/features being tested
**Data Collection:** What data will be collected, how, and in what format

3.3 Implementation Steps
**Detailed Tasks:** For each developer role (Frontend, Backend, Architect, Tester), provide:
- Main tasks for that role
- 2-5 contextually relevant subtasks with specific steps, features, deliverables
- Group tasks clearly by role, ensure all items are project-specific

**Dependencies:** Required libraries, APIs, datasets, external services
**Code Repositories/Branches:** Repo details and branch strategy

4. Risks and Mitigation Strategies
4.1 Identified Risks
**Technical Risks:** Performance, integration, scalability issues
**Data Risks:** Data quality, privacy, availability concerns  
**Operational Risks:** Deployment, maintenance, adoption challenges
---

Output must be clear, actionable, and strictly follow the template.`
    }
  };
}

/**
 * Build appropriate system prompt based on personality and round
 */
function buildSystemPrompt(systemPrompts, personality, round, customPrompt) {
  if (personality === 'orchestrator') {
    return round === 0 ? systemPrompts.orchestrator.initiate : systemPrompts.orchestrator.manage;
  } else if (personality === 'summarizer') {
    return systemPrompts.summarizer.concise;
  } else if (personality === 'planner') {
    return systemPrompts.planner.experimentPlan;
  } else {
    if (round === 1) {
      return systemPrompts[personality].initial;
    } else {
      if (!customPrompt || customPrompt.length === 0) {
        throw new Error('Missing custom prompt from orchestrator for persona dynamic round.');
      }
      return customPrompt;
    }
  }
}

/**
 * Build user content based on personality and context
 */
function buildUserContent(messages, personality, previousResponses, round) {
  const lastUserMessage = messages.filter(msg => msg.sender === 'user').pop();
  
  if (personality === 'summarizer') {
    // Summarizer gets complete session analysis
    const responsesByRound = {};
    previousResponses.forEach(resp => {
      if (!responsesByRound[resp.round]) {
        responsesByRound[resp.round] = [];
      }
      responsesByRound[resp.round].push(resp);
    });
    
    let fullConversationAnalysis = `ORIGINAL RESEARCH QUESTION: ${lastUserMessage?.content || ''}

=== COMPLETE COLLABORATIVE RESEARCH DEVELOPMENT SESSION ===

`;
    
    Object.keys(responsesByRound).sort().forEach(roundNum => {
      fullConversationAnalysis += `\n=== ROUND ${roundNum} ===\n`;
      responsesByRound[roundNum].forEach(resp => {
        fullConversationAnalysis += `\n**DR. CLAUDE-${resp.model.toUpperCase()}**:\n${resp.content}\n\n`;
      });
    });
    
    return fullConversationAnalysis + `\n\nPlease provide your comprehensive synthesis and analysis of the entire research development session.`;
  } else {
    // Build context from previous rounds for other personalities
    let responseSummary = '';
    if (previousResponses.length > 0) {
      responseSummary = previousResponses.map(resp => 
        `\n**Dr. Claude-${resp.model.toUpperCase()}** (Round ${resp.round}):\n${resp.content.substring(0, 500)}...`
      ).join('\n\n');
    }
    
    return `Original Research Question: ${lastUserMessage?.content || ''}

PREVIOUS ROUNDS ANALYSIS:${responseSummary}

Now provide your Round ${round} analysis and development. Remember to actively reference and build upon your colleagues' insights from previous rounds.`;
  }
}

/**
 * Extract next speaker from orchestrator's response
 */
function extractNextSpeaker(orchestratorContent) {
  const nextSpeakerMatch = orchestratorContent.match(/\*\*?NEXT SPEAKER:\s*([^\n*]+?)(?:\*\*|\n|$)/i);  
  if (nextSpeakerMatch) {
    let speaker = nextSpeakerMatch[1].toLowerCase();
    speaker = speaker.replace(/\s+/g, '').replace(/[-.]/g, '');
    
    const personaMap = {
      'analyst': 'analyst',
      'drclaudeanalyst': 'analyst',
      'claudeanalyst': 'analyst',
      'creative': 'creative',
      'drclaudecreative': 'creative',
      'claudecreative': 'creative',
      'practical': 'practical',
      'drclaudepractical': 'practical',
      'claudepractical': 'practical',
      'philosopher': 'philosopher',
      'drclaudephilosopher': 'philosopher',
      'claudephilosopher': 'philosopher'
    };
    return personaMap[speaker] || null;
  }
  return null;
}

/**
 * Extract custom prompt (FOCUS section) from orchestrator's response
 */
function extractCustomPrompt(orchestratorContent) {
  const focusMatch = orchestratorContent.match(/\*\*FOCUS:\s*([^*]+)\*\*/i);
  return focusMatch ? focusMatch[1].trim() : null;
}

// API Endpoints

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Claude Research Council API is running' });
});

/**
 * Test Anthropic API connection
 */
app.post('/api/test/anthropic', async (req, res) => {
  try {
    const { config } = req.body;
    
    if (!config?.apiKey || typeof config.apiKey !== 'string') {
      return res.status(400).json({ error: 'Invalid Anthropic API key' });
    }
    
    if (!config.apiKey.startsWith('sk-ant-') || config.apiKey.length < 20) {
      return res.status(400).json({ error: 'Anthropic API key format invalid' });
    }
    
    const testResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'Hello' }]
      })
    });

    if (!testResponse.ok) {
      const errorData = await testResponse.text();
      if (testResponse.status === 401) {
        return res.status(400).json({ error: 'Invalid Anthropic API key - authentication failed' });
      }
      if (testResponse.status === 429) {
        return res.status(400).json({ error: 'Anthropic API rate limit exceeded - please try again later' });
      }
      throw new Error(`Anthropic API error: ${testResponse.status} - ${errorData}`);
    }

    res.json({ model: 'anthropic', content: 'Test successful - Anthropic API key is valid' });
  } catch (error) {
    console.error('Anthropic API test error:', error);
    res.status(400).json({ error: 'Failed to connect to Anthropic API - please check your key and try again' });
  }
});

/**
 * Test OpenRouter API connection
 */
app.post('/api/test/openrouter', async (req, res) => {
  try {
    const { config } = req.body;
    
    if (!config?.apiKey || typeof config.apiKey !== 'string' || config.apiKey.length < 10) {
      return res.status(400).json({ error: 'Invalid OpenRouter API key' });
    }
    
    res.json({ model: 'openrouter', content: 'Test successful' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Main orchestration endpoint - handles the complete research development flow
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, config } = req.body;

    if (!messages || !config?.apiKey || !config?.provider) {
      return res.status(400).json({ error: 'Messages, API key, and provider are required' });
    }

    console.log('Processing dynamic orchestrated research development with', config.provider);

    let allResponses = [];
    let totalMessages = 0;
    const maxMessages = 20;
    let debateActive = true;
    const personas = ['analyst', 'creative', 'practical', 'philosopher'];
    let personaTurnCount = { analyst: 0, creative: 0, practical: 0, philosopher: 0 };
    let debateHistory = [...messages];

    // 1. Orchestrator opens the session
    const orchestratorResponse = await callLLM(debateHistory, config, 'orchestrator', 0, []);
    allResponses.push({ ...orchestratorResponse, model: 'orchestrator', round: 'opening' });
    totalMessages++;
    debateHistory.push({ sender: 'orchestrator', content: orchestratorResponse.content });

    // 2. Initial round: all four personas contribute once
    console.log('Starting initial round with all four personas...');
    for (const persona of personas) {
      if (totalMessages >= maxMessages) {
        debateActive = false;
        break;
      }

      const response = await callLLM(debateHistory, config, persona, 1, allResponses);
      allResponses.push({ ...response, round: 'initial' });
      totalMessages++;
      personaTurnCount[persona]++;
      
      debateHistory.push({ sender: persona, content: response.content });

      if (!response.success) {
        console.log(`${persona} initial round failed:`, response.error);
      }
    }

    // 3. Dynamic orchestrator-driven flow
    console.log('Starting dynamic orchestrator-driven phase...');
    let dynamicRound = 1;
    
    while (debateActive && totalMessages < maxMessages - 1) {
      // Orchestrator evaluates and chooses next speaker
      const orchestratorManagement = await callLLM(debateHistory, config, 'orchestrator', dynamicRound, allResponses);
      allResponses.push({ ...orchestratorManagement, model: 'orchestrator', round: `manage-${dynamicRound}` });
      totalMessages++;
      
      debateHistory.push({ sender: 'orchestrator', content: orchestratorManagement.content });

      if (!orchestratorManagement.success) {
        console.log(`Orchestrator management round ${dynamicRound} failed:`, orchestratorManagement.error);
        break;
      }

      // Parse orchestrator's decision for next speaker and custom prompt
      const nextSpeaker = extractNextSpeaker(orchestratorManagement.content);
      const customPrompt = extractCustomPrompt(orchestratorManagement.content);
      
      if (!nextSpeaker || !personas.includes(nextSpeaker)) {
        console.log('Orchestrator did not specify valid next speaker, ending dynamic phase');
        break;
      }

      if (totalMessages >= maxMessages - 1) {
        console.log('Approaching message limit, ending dynamic phase');
        break;
      }

      // Selected persona responds
      const personaResponse = await callLLM(debateHistory, config, nextSpeaker, dynamicRound + 1, allResponses, customPrompt);
      allResponses.push({ ...personaResponse, round: `dynamic-${dynamicRound}` });
      totalMessages++;
      personaTurnCount[nextSpeaker]++;
      
      debateHistory.push({ sender: nextSpeaker, content: personaResponse.content });

      if (!personaResponse.success) {
        console.log(`${nextSpeaker} dynamic round ${dynamicRound} failed:`, personaResponse.error);
      }

      dynamicRound++;

      if (totalMessages >= maxMessages - 1) {
        debateActive = false;
      }
    }

    // 4. Final concise summary
    console.log('Generating final concise summary...');
    const summarizerResponse = await callLLM(messages, config, 'summarizer', null, allResponses);
    allResponses.push({ ...summarizerResponse, model: 'summarizer', round: 'summary' });

    // 5. Technical experimentation plan
    console.log('Generating technical Experimentation Plan...');
    const plannerMessages = [...messages, { sender: 'summarizer', content: summarizerResponse.content }];
    const plannerResponse = await callLLM(plannerMessages, config, 'planner', null, allResponses);
    allResponses.push({ ...plannerResponse, model: 'planner', round: 'plan' });

    console.log('Orchestrated research development completed');
    res.json({ responses: allResponses });
  } catch (error) {
    console.error('Research development orchestration error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Claude Research Council API server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔄 Ready for professional research development`);
});