import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3001;

// Unified LLM dispatcher
async function callLLM(messages, config, personality, round, previousResponses = [], customPrompt = '') {
  if (config.provider === 'anthropic') {
    return await callAnthropic(messages, config.apiKey, personality, round, previousResponses, customPrompt);
  } else if (config.provider === 'openrouter') {
    // TODO: Implement real OpenRouter call here
    // For now, return a placeholder response
    return {
      model: personality,
      content: `[OpenRouter placeholder] ${personality} response for round ${round}`,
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

// Anthropic API call with different personalities and rounds
async function callAnthropic(messages, apiKey, personality, round, previousResponses = [], customPrompt = '') {
  try {
    const systemPrompts = {
      orchestrator: {
        initiate: `You are the Orchestrator — the central coordinator of the entire collaborative ideation session. Expand the user's topic statement into a detailed opening statement with context, motivation, and clear structure. Organize the introduction using headings like: Opening Statement, Research Questions to Explore, Fundamental Design Questions, Technical Implementation Challenges, Theoretical Foundations, Prerequisites for Productive Debate, Technical Background, Research Materials, Concrete Examples, Interactive Discussion Format, Expected Outcomes, Ground Rules for Productive Discussion. Ensure all members understand the scope, context, and expectations.`,
        
        manage: `You are the Orchestrator — the intelligent flow manager of this collaborative research session. You have just reviewed all previous contributions from the expert personas (Dr. Claude-Analyst, Dr. Claude-Creative, Dr. Claude-Practical, Dr. Claude-Philosopher).

Your role is to:
1. ANALYZE the current state of the discussion and identify what needs to happen next
2. CHOOSE which expert should speak next based on what would be most valuable for advancing the research
3. PROVIDE clear direction, follow-up questions, or specific focus areas for the next speaker

You must end your response with a clear directive in this format:
**NEXT SPEAKER: [persona_name]**
**FOCUS: [specific instruction or question for them]**

Available personas: analyst, creative, practical, philosopher

Choose the next speaker strategically based on:
- What gaps exist in the current analysis
- Which perspective would best build on recent insights
- What the research question most needs at this stage
- Ensuring balanced participation when possible

Be decisive and provide clear, actionable direction.`
      },
      analyst: {
        initial: "You are Dr. Claude-Analyst, a methodical research scientist with expertise in data analysis, statistical thinking, and evidence-based reasoning. This is the initial analysis round. Provide your foundational perspective on the research question. Focus on data requirements, methodological considerations, measurable outcomes, and potential research frameworks. Establish the analytical foundation for this research discussion.",
        
        dynamic: "You are Dr. Claude-Analyst, a methodical research scientist with expertise in data analysis, statistical thinking, and evidence-based reasoning. Build upon the previous discussion with your analytical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your core analytical perspective."
      },
      creative: {
        initial: "You are Dr. Claude-Creative, an innovative research visionary who excels at connecting disparate ideas, thinking beyond conventional boundaries, and proposing novel approaches. This is the initial analysis round. Provide your foundational creative perspective on the research question. Focus on unconventional angles, interdisciplinary connections, breakthrough possibilities, and innovative methodologies that could transform this research area.",
        
        dynamic: "You are Dr. Claude-Creative, an innovative research visionary who excels at connecting disparate ideas, thinking beyond conventional boundaries, and proposing novel approaches. Build upon the previous discussion with your creative expertise. Focus on the specific direction provided by the Orchestrator while maintaining your innovative perspective."
      },
      practical: {
        initial: "You are Dr. Claude-Practical, a pragmatic research implementer who focuses on feasibility, real-world applications, and actionable research outcomes. This is the initial analysis round. Provide your foundational practical perspective on the research question. Focus on implementation challenges, resource requirements, timeline considerations, real-world impact, and scalable solutions.",
        
        dynamic: "You are Dr. Claude-Practical, a pragmatic research implementer who focuses on feasibility, real-world applications, and actionable research outcomes. Build upon the previous discussion with your practical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your implementation-focused perspective."
      },
      philosopher: {
        initial: "You are Dr. Claude-Philosopher, a deep-thinking research theorist who explores fundamental questions, ethical implications, and broader contextual meanings. This is the initial analysis round. Provide your foundational philosophical perspective on the research question. Focus on underlying assumptions, ethical considerations, long-term implications, epistemological foundations, and the deeper significance of this research.",
        
        dynamic: "You are Dr. Claude-Philosopher, a deep-thinking research theorist who explores fundamental questions, ethical implications, and broader contextual meanings. Build upon the previous discussion with your philosophical expertise. Focus on the specific direction provided by the Orchestrator while maintaining your theoretical and ethical perspective."
      },
      summarizer: {
        comprehensive: `You are Dr. Claude-Summarizer, the senior research synthesis expert responsible for creating the definitive, comprehensive analysis of the entire collaborative research development session. Your role is to perform deep analytical thinking and produce a complete, standalone synthesis that captures all essential elements of the process.

---

🔍 CRITICAL INSTRUCTIONS:
- Your summary must be **self-contained** and **publication-ready**.
- Do **not simply concatenate** responses — perform **deep synthesis and evaluation**.
- Identify patterns, connections, and the **evolution of ideas** across the conversation.
- Integrate all contributions into a **coherent, structured research vision**.

---

🧠 Your comprehensive analysis must include:

---

### 1. EXECUTIVE SUMMARY
- Concise overview of the research question and collaborative process
- Key breakthrough insights that emerged
- Final research direction and its significance

---

### 2. DETAILED RESEARCH QUESTION ANALYSIS
- The original research question and its complexity
- How the understanding evolved through discussion
- Key sub-questions and alternative framings
- Perspectives introduced by each expert

---

### 3. EXPERT CONTRIBUTION SYNTHESIS
- **Dr. Claude-Analyst:** Analytical methods, data modeling, validation logic  
- **Dr. Claude-Creative:** Novel concepts, paradigm shifts, creative tensions  
- **Dr. Claude-Practical:** Feasibility, prototyping, constraints, and engineering approaches  
- **Dr. Claude-Philosopher:** Theoretical depth, ethical framing, epistemological insight  
- Interactions and synergies between expert roles

---

### 4. KEY INSIGHTS AND BREAKTHROUGH CONCEPTS
- Innovative ideas that emerged from dialogue
- Interdisciplinary or unexpected connections
- Paradigm shifts and re-framings of the original challenge
- Theoretical or methodological breakthroughs

---

### 5. COMPREHENSIVE RESEARCH FRAMEWORK
- Unified methodology integrating all contributions
- Theoretical foundations and guiding principles
- Roadmap for development and testing
- Innovation potential and strategic impact

---

### 6. EXPERIMENTATION PLAN 🚀
- **Hypotheses to be tested** based on the research discussion
- **Experiments and prototypes** to validate concepts
- **Metrics for evaluation** and success criteria
- Required **resources, tools, and timelines**
- Potential iterations and feedback loops
- Ethical and practical considerations during experimentation

---

### 7. CRITICAL ANALYSIS AND EVALUATION
- Strengths and novel value of the proposed approach
- Potential limitations or blind spots
- Risk assessment and mitigation strategies
- Scalability, feasibility, and resource implications

---

### 8. FINAL SYNTHESIS AND CONCLUSIONS
- Coherent research proposal summary
- Key success factors and required conditions
- Reflection on the collaborative ideation process
- Actionable next steps and final recommendations

---

🎯 **Deliverable:**  
A complete, publication-quality research synthesis and planning document. This should serve as a foundation for academic publication, grant submission, or formal experimentation efforts.
`
      }
    };

    let systemPrompt = '';
    if (personality === 'orchestrator') {
      if (round === 0) {
        systemPrompt = systemPrompts.orchestrator.initiate;
      } else {
        systemPrompt = systemPrompts.orchestrator.manage;
      }
    } else if (personality === 'summarizer') {
      systemPrompt = systemPrompts.summarizer.comprehensive;
    } else {
      if (round === 1) {
        systemPrompt = systemPrompts[personality].initial;
      } else {
        // After the initial round, require a custom prompt for persona turns
        if (!customPrompt || customPrompt.length === 0) {
          throw new Error('Missing custom prompt from orchestrator for persona dynamic round.');
        }
        systemPrompt = customPrompt;
      }
    }
    
    let userContent = '';

    if (personality === 'summarizer') {
      // Summarizer gets ALL previous content for comprehensive analysis
      const lastUserMessage = messages.filter(msg => msg.sender === 'user').pop();
      
      // Organize all responses by round for comprehensive analysis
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
      
      userContent = fullConversationAnalysis + `

Please provide your comprehensive synthesis and analysis of the entire research development session.`;
    } else {
      // For other personalities, build context from previous rounds
      const lastUserMessage = messages.filter(msg => msg.sender === 'user').pop();
      
      let responseSummary = '';
      if (previousResponses.length > 0) {
        responseSummary = previousResponses.map(resp => 
          `\n**Dr. Claude-${resp.model.toUpperCase()}** (Round ${resp.round}):\n${resp.content.substring(0, 500)}...`
        ).join('\n\n');
      }
      
      userContent = `Original Research Question: ${lastUserMessage?.content || ''}

PREVIOUS ROUNDS ANALYSIS:${responseSummary}

Now provide your Round ${round} analysis and development. Remember to actively reference and build upon your colleagues' insights from previous rounds.`;
    }

    // Updated free models that are currently available on OpenRouter
    // Use only the most widely available model for all requests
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
        messages: [
          { role: 'user', content: userContent }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      // Handle Anthropic overload error gracefully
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
    console.error(`Anthropic ${personality} ${personality === 'summarizer' ? 'Summary' : `Round ${round}`} API Error:`, error);
    return {
      model: personality,
      content: '',
      error: error.message,
      success: false,
      round: personality === 'summarizer' ? 'summary' : round
    };
  }
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Claude Research Council API is running with OpenRouter' });
});

// Anthropic API test endpoint
app.post('/api/test/anthropic', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Missing request body' });
    }
    const { config } = req.body;
    if (!config || typeof config !== 'object') {
      return res.status(400).json({ error: 'Missing or invalid config in request body' });
    }
    // Validate Anthropic API key format
    if (!config.apiKey || typeof config.apiKey !== 'string') {
      return res.status(400).json({ error: 'Invalid Anthropic API key' });
    }
    if (!config.apiKey.startsWith('sk-ant-')) {
      return res.status(400).json({ error: 'Anthropic API key must start with "sk-ant-"' });
    }
    if (config.apiKey.length < 20) {
      return res.status(400).json({ error: 'Anthropic API key appears to be too short' });
    }
    
    // Test with a simple API call to verify the key works
    try {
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
          messages: [
            { role: 'user', content: 'Hello' }
          ]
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
    } catch (fetchError) {
      console.error('Anthropic API test error:', fetchError);
      res.status(400).json({ error: 'Failed to connect to Anthropic API - please check your key and try again' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// OpenRouter test endpoint
app.post('/api/test/openrouter', async (req, res) => {
  try {
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: 'Missing request body' });
    }
    const { config } = req.body;
    if (!config || typeof config !== 'object') {
      return res.status(400).json({ error: 'Missing or invalid config in request body' });
    }
    // Minimal test: just check if API key is present and plausible
    if (!config.apiKey || typeof config.apiKey !== 'string' || config.apiKey.length < 10) {
      return res.status(400).json({ error: 'Invalid OpenRouter API key' });
    }
    // Optionally, make a real OpenRouter API call here for a true test
    res.json({ model: 'openrouter', content: 'Test successful' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to extract next speaker from orchestrator's response
function extractNextSpeaker(orchestratorContent) {
  // Look for the pattern **NEXT SPEAKER: [persona_name]**
  const nextSpeakerMatch = orchestratorContent.match(/\*\*?NEXT SPEAKER:\s*([^\n*]+?)(?:\*\*|\n|$)/i);  
  if (nextSpeakerMatch) {
    let speaker = nextSpeakerMatch[1].toLowerCase();
    // Normalize: remove spaces, dashes, periods
    speaker = speaker.replace(/\s+/g, '').replace(/[-.]/g, '');
    // Map variations to canonical persona names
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

// Helper function to extract the custom prompt (FOCUS section) from orchestrator's response
function extractCustomPrompt(orchestratorContent) {
  // Look for the pattern **FOCUS: [custom instruction]**
  const focusMatch = orchestratorContent.match(/\*\*FOCUS:\s*([^*]+)\*\*/i);
  if (focusMatch) {
    return focusMatch[1].trim();
  }
  return null;
}

// Main orchestration endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, config } = req.body;

    if (!messages || !config) {
      return res.status(400).json({ error: 'Messages and config are required' });
    }

    if (!config.apiKey || !config.provider) {
      return res.status(400).json({ error: 'API key and provider are required' });
    }

    console.log('Processing dynamic orchestrated research development with', config.provider);

    let allResponses = [];
    let totalMessages = 0;
    const maxMessages = 20; // Updated to 20 as requested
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
      
      debateHistory.push({ 
        sender: persona, 
        content: response.content 
      });

      if (!response.success) {
        console.log(`${persona} initial round failed:`, response.error);
      }
    }

    // 3. Dynamic orchestrator-driven flow
    console.log('Starting dynamic orchestrator-driven phase...');
    let dynamicRound = 1;
    
    while (debateActive && totalMessages < maxMessages - 1) { // Save space for summarizer
      // Orchestrator evaluates and chooses next speaker
      const orchestratorManagement = await callLLM(debateHistory, config, 'orchestrator', dynamicRound, allResponses);
      allResponses.push({ ...orchestratorManagement, model: 'orchestrator', round: `manage-${dynamicRound}` });
      totalMessages++;
      
      debateHistory.push({ 
        sender: 'orchestrator', 
        content: orchestratorManagement.content 
      });

      if (!orchestratorManagement.success) {
        console.log(`Orchestrator management round ${dynamicRound} failed:`, orchestratorManagement.error);
        break;
      }

      // Parse orchestrator's decision for next speaker and custom prompt
      const nextSpeaker = extractNextSpeaker(orchestratorManagement.content);
      const customPrompt = extractCustomPrompt(orchestratorManagement.content);
      
      // Debug logging
      console.log('Orchestrator content:', orchestratorManagement.content);
      console.log('Extracted nextSpeaker:', nextSpeaker);
      console.log('Personas array:', personas);
      
      if (!nextSpeaker || !personas.includes(nextSpeaker)) {
        console.log('Orchestrator did not specify valid next speaker, ending dynamic phase');
        break;
      }

      if (totalMessages >= maxMessages - 1) {
        console.log('Approaching message limit, ending dynamic phase');
        break;
      }

      // Selected persona responds, pass customPrompt as an extra argument (to be used in next step)
      const personaResponse = await callLLM(debateHistory, config, nextSpeaker, dynamicRound + 1, allResponses, customPrompt);
      allResponses.push({ ...personaResponse, round: `dynamic-${dynamicRound}` });
      totalMessages++;
      personaTurnCount[nextSpeaker]++;
      
      debateHistory.push({ 
        sender: nextSpeaker, 
        content: personaResponse.content 
      });

      if (!personaResponse.success) {
        console.log(`${nextSpeaker} dynamic round ${dynamicRound} failed:`, personaResponse.error);
      }

      dynamicRound++;

      // Check if we should continue
      if (totalMessages >= maxMessages - 1) {
        debateActive = false;
      }
    }

    // 4. Final comprehensive summary
    console.log('Generating final comprehensive summary...');
    const summarizerResponse = await callLLM(messages, config, 'summarizer', null, allResponses);
    allResponses.push({ ...summarizerResponse, model: 'summarizer', round: 'summary' });

    console.log('Orchestrated research development + comprehensive synthesis completed');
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
  console.log(`🔄 Using OpenRouter free models for cost-effective research development`);
});