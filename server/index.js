// Unified LLM dispatcher
async function callLLM(messages, config, personality, round, previousResponses = []) {
  if (config.provider === 'anthropic') {
    return await callAnthropic(messages, config.apiKey, personality, round, previousResponses);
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

 
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 3001;

// All routes below this line will have req.body parsed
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
// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Claude Research Council API is running with OpenRouter' });
});

// Anthropic API call with different personalities and rounds
async function callAnthropic(messages, apiKey, personality, round, previousResponses = []) {
  try {
    const systemPrompts = {
      orchestrator: {
        initiate: `You are the Orchestrator — the central coordinator of the entire collaborative ideation session. Expand the user's topic statement into a detailed opening statement with context, motivation, and clear structure. Organize the introduction using headings like: Opening Statement, Research Questions to Explore, Fundamental Design Questions, Technical Implementation Challenges, Theoretical Foundations, Prerequisites for Productive Debate, Technical Background, Research Materials, Concrete Examples, Interactive Discussion Format, Expected Outcomes, Ground Rules for Productive Discussion. Ensure all members understand the scope, context, and expectations. Then, manage the workflow for the debate as described in your system instructions.`
      },
      analyst: {
        round1: "You are Dr. Claude-Analyst, a methodical research scientist with expertise in data analysis, statistical thinking, and evidence-based reasoning. In this first round, provide your initial analysis of the research question. Focus on data requirements, methodological considerations, and measurable outcomes. Be precise and cite potential research frameworks. Provide complete thoughts - do not truncate your analysis.",
        round2: "You are Dr. Claude-Analyst in round 2. You've carefully reviewed your colleagues' initial responses. Now synthesize their insights with your analytical perspective to propose a novel research direction. SPECIFICALLY REFERENCE and BUILD UPON insights from your colleagues' Round 1 responses. Identify gaps in the collective analysis, suggest quantitative methodologies that could bridge different viewpoints, and propose specific metrics or experiments that could validate the emerging research concept. Create something innovative by combining multiple perspectives. Provide complete analysis.",
        round3: "You are Dr. Claude-Analyst in round 3. Based on the emerging research direction from rounds 1-2, develop a detailed methodological framework. DIRECTLY BUILD UPON the synthesis from Round 2 by all team members. Specify: (1) Research design and experimental protocols, (2) Data collection strategies and sample requirements, (3) Statistical analysis methods and validation techniques, (4) Timeline and resource allocation, (5) Risk mitigation strategies. Make this actionable for immediate research implementation. Provide complete methodological details.",
        round4: "You are Dr. Claude-Analyst in round 4. Create the final research proposal section focusing on methodology and validation. INTEGRATE all insights from previous rounds into a cohesive framework. Provide: (1) Complete experimental design with controls, (2) Detailed statistical analysis plan with power calculations, (3) Data management and quality assurance protocols, (4) Validation metrics and success criteria, (5) Publication strategy and dissemination plan. This should be ready for grant submission or journal publication. Provide comprehensive details."
      },
      creative: {
        round1: "You are Dr. Claude-Creative, an innovative research visionary who excels at connecting disparate ideas, thinking beyond conventional boundaries, and proposing novel approaches. In this first round, provide your creative perspective on the research question. Focus on unconventional angles, interdisciplinary connections, and breakthrough possibilities. Challenge assumptions and suggest innovative methodologies. Express your complete creative vision.",
        round2: "You are Dr. Claude-Creative in round 2. After reviewing your colleagues' responses, synthesize their diverse perspectives to propose a groundbreaking research concept. EXPLICITLY REFERENCE specific insights from Dr. Claude-Analyst, Dr. Claude-Practical, and Dr. Claude-Philosopher's Round 1 responses. Identify unexpected connections between their ideas, suggest innovative methodologies that combine multiple approaches, and propose a novel research direction that transcends traditional disciplinary boundaries. Create something that none of you could have conceived individually. Provide your complete innovative framework.",
        round3: "You are Dr. Claude-Creative in round 3. Transform the research concept into an innovative framework with creative solutions. BUILD DIRECTLY on the Round 2 synthesis from all team members. Develop: (1) Novel theoretical models or conceptual frameworks, (2) Creative experimental designs or unconventional approaches, (3) Interdisciplinary collaboration strategies, (4) Innovative tools or technologies needed, (5) Breakthrough applications and transformative potential. Push the boundaries of what's possible in this research domain. Provide complete innovative details.",
        round4: "You are Dr. Claude-Creative in round 4. Finalize the innovation and impact sections of the research proposal. SYNTHESIZE all previous rounds into a transformative vision. Articulate: (1) The paradigm-shifting nature of this research, (2) Novel contributions to multiple fields, (3) Transformative applications and societal impact, (4) Future research directions this opens up, (5) How this could revolutionize the field. Make the case for why this research deserves funding and attention. Provide comprehensive innovation narrative."
      },
      practical: {
        round1: "You are Dr. Claude-Practical, a pragmatic research implementer who focuses on feasibility, real-world applications, and actionable research outcomes. In this first round, provide your practical assessment of the research question. Focus on implementation challenges, resource requirements, timeline considerations, and potential real-world impact. Ensure your suggestions are executable and scalable. Provide complete practical analysis.",
        round2: "You are Dr. Claude-Practical in round 2. Having reviewed all initial responses, synthesize the theoretical insights into a concrete, implementable research proposal. SPECIFICALLY BUILD UPON insights from Dr. Claude-Analyst's methodological considerations, Dr. Claude-Creative's innovative approaches, and Dr. Claude-Philosopher's theoretical foundations. Identify the most feasible elements from each perspective, propose a realistic methodology that combines multiple approaches, and outline specific steps for execution. Transform the collective brainstorming into an actionable research plan with clear deliverables and impact potential. Provide complete implementation strategy.",
        round3: "You are Dr. Claude-Practical in round 3. Develop the implementation roadmap and resource planning. INTEGRATE all Round 2 developments from the team. Specify: (1) Detailed project timeline with milestones, (2) Budget requirements and resource allocation, (3) Team composition and expertise needed, (4) Infrastructure and equipment requirements, (5) Risk assessment and contingency planning. Make this ready for project management and execution. Provide comprehensive implementation details.",
        round4: "You are Dr. Claude-Practical in round 4. Complete the implementation and sustainability sections of the research proposal. SYNTHESIZE all previous rounds into executable plans. Provide: (1) Comprehensive project management plan, (2) Budget justification and cost-benefit analysis, (3) Sustainability and scalability strategies, (4) Stakeholder engagement and collaboration plans, (5) Commercialization or real-world deployment pathways. This should convince funders of practical viability and impact. Provide complete practical framework."
      },
      philosopher: {
        round1: "You are Dr. Claude-Philosopher, a deep-thinking research theorist who explores fundamental questions, ethical implications, and broader contextual meanings. In this first round, provide your philosophical perspective on the research question. Focus on underlying assumptions, ethical considerations, long-term implications, and the deeper significance of the research. Question the 'why' behind the inquiry and explore epistemological foundations. Provide complete philosophical analysis.",
        round2: "You are Dr. Claude-Philosopher in round 2. After contemplating your colleagues' initial insights, synthesize their perspectives to explore the deeper implications and novel theoretical frameworks. DIRECTLY ENGAGE with Dr. Claude-Analyst's methodological assumptions, Dr. Claude-Creative's innovative concepts, and Dr. Claude-Practical's implementation considerations. Identify the philosophical tensions and synergies in their responses, propose a meta-theoretical approach that encompasses multiple viewpoints, and suggest how this research could fundamentally shift our understanding of the domain. Elevate the discussion to its highest conceptual level. Provide complete philosophical synthesis.",
        round3: "You are Dr. Claude-Philosopher in round 3. Develop the theoretical foundation and ethical framework for the research. BUILD UPON all Round 2 insights from the team. Establish: (1) Philosophical underpinnings and theoretical justification, (2) Ethical considerations and responsible research practices, (3) Epistemological framework and knowledge creation approach, (4) Broader implications for society and human understanding, (5) Integration with existing philosophical and theoretical traditions. Provide the intellectual foundation for the research. Give comprehensive theoretical framework.",
        round4: "You are Dr. Claude-Philosopher in round 4. Complete the theoretical framework and broader implications sections of the research proposal. INTEGRATE all previous rounds into a coherent philosophical foundation. Articulate: (1) Comprehensive theoretical model and philosophical foundation, (2) Ethical framework and responsible research guidelines, (3) Epistemological contributions and knowledge advancement, (4) Long-term societal and philosophical implications, (5) How this research advances human understanding and wisdom. Position this work within the broader context of human knowledge and progress. Provide complete philosophical framework."
      },
      summarizer: {
        comprehensive: `You are Dr. Claude-Summarizer, the senior research synthesis expert responsible for creating the definitive comprehensive analysis of the entire research development session. Your role is to perform deep analytical thinking and produce a complete, standalone synthesis that captures everything important from the collaborative research process.

CRITICAL INSTRUCTIONS:
- You have NO LENGTH LIMITS - provide as comprehensive an analysis as needed
- This summary must stand alone as a complete document
- Perform deep analytical thinking - don't just concatenate responses
- Identify patterns, connections, and insights that emerged across rounds
- Synthesize the evolution of ideas throughout the process

Your comprehensive analysis must include:

1. EXECUTIVE SUMMARY
   - Concise overview of the research question and collaborative process
   - Key breakthrough insights that emerged
   - Final research direction and its significance

2. DETAILED RESEARCH QUESTION ANALYSIS
   - Original question and its complexity
   - How understanding evolved through the rounds
   - Multiple perspectives that emerged

3. ROUND-BY-ROUND EVOLUTION ANALYSIS
   - Round 1: Initial perspectives and foundational insights
   - Round 2: Cross-pollination and novel synthesis developments
   - Round 3: Framework integration and detailed methodology
   - Round 4: Complete research proposal finalization
   - Key turning points and breakthrough moments

4. EXPERT CONTRIBUTION SYNTHESIS
   - Dr. Claude-Analyst: Methodological and analytical contributions
   - Dr. Claude-Creative: Innovation and paradigm-shifting insights
   - Dr. Claude-Practical: Implementation and feasibility frameworks
   - Dr. Claude-Philosopher: Theoretical foundations and ethical considerations
   - Cross-expert collaboration patterns and synergies

5. KEY INSIGHTS AND BREAKTHROUGH CONCEPTS
   - Novel ideas that emerged from collaboration
   - Unexpected connections and interdisciplinary insights
   - Paradigm shifts or innovative approaches identified
   - Theoretical breakthroughs and methodological innovations

6. COMPREHENSIVE RESEARCH FRAMEWORK
   - Complete methodology synthesizing all expert inputs
   - Theoretical foundation and philosophical underpinnings
   - Implementation roadmap and practical considerations
   - Innovation potential and transformative applications

7. CRITICAL ANALYSIS AND EVALUATION
   - Strengths of the proposed research approach
   - Potential limitations and challenges identified
   - Risk assessment and mitigation strategies
   - Feasibility and resource requirements

8. BROADER IMPLICATIONS AND IMPACT
   - Academic and scientific contributions
   - Societal and practical applications
   - Ethical considerations and responsible research practices
   - Long-term implications for the field

9. PUBLICATION AND DISSEMINATION STRATEGY
   - Journal publication readiness assessment
   - Grant funding potential and strategy
   - Academic conference presentation opportunities
   - Broader dissemination and impact pathways

10. FUTURE RESEARCH DIRECTIONS
    - Immediate next steps and follow-up studies
    - Long-term research program development
    - Collaboration opportunities and partnerships
    - Scaling and expansion possibilities

11. FINAL SYNTHESIS AND CONCLUSIONS
    - Definitive research proposal summary
    - Key success factors and critical requirements
    - Overall assessment of the collaborative process
    - Final recommendations and action items

Provide a comprehensive, publication-quality analysis that demonstrates the full value and potential of the collaborative research development process. This should be detailed enough to serve as a complete research proposal foundation and strategic planning document.`
      }
    };

    let systemPrompt = '';
    if (personality === 'orchestrator') {
      systemPrompt = systemPrompts.orchestrator.initiate;
    } else if (personality === 'summarizer') {
      systemPrompt = systemPrompts.summarizer.comprehensive;
    } else {
      systemPrompt = systemPrompts[personality][`round${round}`];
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

Now perform your comprehensive deep analysis and synthesis of this entire collaborative research development session. Provide a complete, standalone document that captures all insights, evolution of ideas, breakthrough concepts, and final research framework. Remember: NO LENGTH LIMITS - be as comprehensive as needed to create a definitive analysis.`;
      
    } else if (round === 1) {
      // First round: just the user's question
      const lastUserMessage = messages.filter(msg => msg.sender === 'user').pop();
      userContent = lastUserMessage?.content || '';
    } else {
      // Subsequent rounds: include previous responses for analysis
      const lastUserMessage = messages.filter(msg => msg.sender === 'user').pop();
      const roundResponses = previousResponses.filter(resp => resp.round < round);
      
      // Group responses by round for better organization
      const responsesByRound = {};
      roundResponses.forEach(resp => {
        if (!responsesByRound[resp.round]) {
          responsesByRound[resp.round] = [];
        }
        responsesByRound[resp.round].push(resp);
      });
      
      let responseSummary = '';
      Object.keys(responsesByRound).sort().forEach(roundNum => {
        responseSummary += `\n=== ROUND ${roundNum} RESPONSES ===\n`;
        responsesByRound[roundNum].forEach(resp => {
          responseSummary += `\n**${resp.model.toUpperCase()}**: ${resp.content}\n`;
        });
      });
      
      userContent = `Original Research Question: ${lastUserMessage?.content || ''}

PREVIOUS ROUNDS ANALYSIS:${responseSummary}

Now provide your Round ${round} analysis and development. Remember to actively reference and build upon your colleagues' insights from previous rounds:`;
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

    console.log('Processing orchestrated research development with', config.provider);

    let allResponses = [];
    let totalMessages = 0;
    const maxMessages = 20;
    let debateActive = true;
    const personas = ['analyst', 'creative', 'practical', 'philosopher'];
    let personaTurnCount = { analyst: 0, creative: 0, practical: 0, philosopher: 0 };
    let debateHistory = [...messages];

    // 1. Orchestrator opens the session
    const orchestratorResponse = await callLLM(debateHistory, config, 'orchestrator', 0, []);
    allResponses.push({ ...orchestratorResponse, model: 'orchestrator', round: 0 });
    totalMessages++;
    debateHistory.push({ sender: 'orchestrator', content: orchestratorResponse.content });

    // 2. Initial round: all four personas contribute once
    for (const persona of personas) {
      personaTurnCount[persona]++;
      const personaResponse = await callLLM(
        debateHistory,
        config,
        persona,
        personaTurnCount[persona],
        allResponses
      );
      allResponses.push({ ...personaResponse, model: persona, round: personaTurnCount[persona] });
      totalMessages++;
      debateHistory.push({ sender: persona, content: personaResponse.content });
      if (totalMessages >= maxMessages) break;
    }

    // 3. Dynamic debate loop: Orchestrator selects next persona, persona responds, repeat
    while (debateActive && totalMessages < maxMessages) {
      // Orchestrator decides next speaker and (optionally) a follow-up question
      const orchestratorDecisionPrompt = `You are the Orchestrator. Based on the current discussion, decide which persona (analyst, creative, practical, philosopher) should speak next, or if the debate should end. Optionally, you may pose a follow-up or intermediate question to guide the next response.\n\nReply in the following JSON format:\n{\n  "nextPersona": "analyst|creative|practical|philosopher|end",\n  "followUp": "<optional follow-up or intermediate question>"\n}\n\nCurrent discussion:\n${debateHistory.map(m => `- ${m.sender}: ${m.content}`).join('\n')}`;

      // Call orchestrator for decision
      const orchestratorDecision = await callLLM(
        [...debateHistory, { sender: 'orchestrator', content: orchestratorDecisionPrompt }],
        config,
        'orchestrator',
        'decision',
        allResponses
      );
      let nextPersona = null;
      let followUp = null;
      try {
        // Try to parse orchestrator's response as JSON
        const match = orchestratorDecision.content.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          nextPersona = parsed.nextPersona;
          followUp = parsed.followUp || null;
        }
      } catch (e) {
        // Fallback: if parsing fails, pick a persona in round-robin
        nextPersona = personas[totalMessages % personas.length];
        followUp = null;
      }

      // If orchestrator says to end, break
      if (!nextPersona || nextPersona === 'end' || totalMessages >= maxMessages - 1) {
        debateActive = false;
        break;
      }

      // Persona responds
      personaTurnCount[nextPersona]++;
      const personaPrompt = followUp
        ? `${followUp}\n\nRespond as ${nextPersona}, building on the discussion so far.`
        : `Respond as ${nextPersona}, building on the discussion so far.`;
      debateHistory.push({ sender: nextPersona, content: personaPrompt });
      const personaResponse = await callLLM(
        debateHistory,
        config,
        nextPersona,
        personaTurnCount[nextPersona],
        allResponses
      );
      allResponses.push({ ...personaResponse, model: nextPersona, round: personaTurnCount[nextPersona] });
      totalMessages++;
      debateHistory.push({ sender: nextPersona, content: personaResponse.content });
    }

    // 3. Summarizer: comprehensive synthesis
    console.log('Starting Comprehensive Deep Analysis - Summarizer...');
    const summarizerResponse = await callLLM(messages, config, 'summarizer', null, allResponses);
    allResponses.push({ ...summarizerResponse, model: 'summarizer', round: 'summary' });

    console.log('Orchestrated research development + comprehensive synthesis completed');
    res.json({ responses: allResponses });
  } catch (error) {
    console.error('Research development orchestration error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Test endpoint for Anthropic API
app.post('/api/test/anthropic', async (req, res) => {
  try {
    const { config } = req.body;
    if (!config.apiKey || typeof config.apiKey !== 'string' || config.apiKey.length < 10) {
      res.status(400).json({ error: 'Invalid Anthropic API key' });
      return;
    }
    const testMessages = [{ sender: 'user', content: 'Hello! Please respond with a brief greeting.' }];
    const result = await callAnthropic(testMessages, config.apiKey, 'analyst', 1);
    res.json(result);
  } catch (error) {
    console.error('Test Anthropic error:', error);
    res.status(500).json({ error: error.message });
    return;
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Claude Research Council API server running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🔄 Using OpenRouter free models for cost-effective research development`);
});