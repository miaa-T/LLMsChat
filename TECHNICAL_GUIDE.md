# Claude Research Council - Technical Guide

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Architecture](#2-project-architecture)
3. [Codebase Structure](#3-codebase-structure)
4. [Core Functionalities](#4-core-functionalities)
5. [Data Flow & State Management](#5-data-flow--state-management)
6. [Deployment & Environment](#6-deployment--environment)
7. [Best Practices & Conventions](#7-best-practices--conventions)
8. [Future Development Roadmap](#8-future-development-roadmap)
9. [Developer Onboarding Notes](#9-developer-onboarding-notes)
10. [Appendices](#10-appendices)

---

## 1. Executive Summary

### 1.1 Project Overview

Claude Research Council is a sophisticated AI-powered research development platform that orchestrates dynamic, multi-expert debates to produce comprehensive, publication-ready research proposals. The system leverages multiple AI personas, each specializing in different aspects of research, to progressively build, analyze, and synthesize ideas through structured collaborative sessions.

### 1.2 Core Value Proposition

The platform transforms traditional research methodology by implementing:

- **Dynamic Orchestration**: AI-driven expert selection and intelligent flow management
- **Multi-Expert Perspectives**: 5 specialized AI personas with distinct expertise domains
- **Progressive Development**: Round-based iterative building upon previous insights
- **Comprehensive Synthesis**: Unlimited-length structured analysis and documentation
- **Technical Planning**: Implementation roadmaps and detailed experimentation plans
- **Professional Output**: Publication-ready research proposals and technical documentation

### 1.3 Technical Implementation Highlights

The codebase implements these concepts through:

1. **Orchestrator Pattern**: Central coordinator (`orchestrator` persona) that intelligently selects which expert should contribute next based on evolving research needs
2. **Persona System**: Four core expert personas (`analyst`, `creative`, `practical`, `philosopher`) plus specialized roles (`summarizer`, `planner`)
3. **Progressive Flow**: Initial analysis round followed by dynamic orchestrator-driven phases
4. **Synthesis Engine**: Comprehensive analysis of entire session by dedicated summarizer
5. **Technical Planning**: Automated generation of implementation roadmaps and experimentation plans

### 1.4 Business Impact

- Accelerates research development cycles from weeks to hours
- Ensures comprehensive coverage of methodological, creative, practical, and philosophical perspectives
- Produces publication-ready outputs with minimal human intervention
- Scales expert consultation beyond traditional resource constraints

---

## 2. Project Architecture

### 2.1 Overall Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TypeScript)            │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  ChatInterface  │  │  ConfigModal    │  │ MessageBubble│ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
│                              │                              │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │           LLM Orchestrator Service                      │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP API
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Node.js + Express)             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              Orchestration Engine                       │ │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │ │
│  │  │ Persona     │  │ Flow        │  │ Response        │  │ │
│  │  │ Management  │  │ Controller  │  │ Synthesizer     │  │ │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘  │ │
│  └─────────────────────────────────────────────────────────┘ │
│                              │                              │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │              LLM API Integration Layer                  │ │
│  │  ┌─────────────────┐           ┌─────────────────────┐  │ │
│  │  │ Anthropic       │           │ OpenRouter          │  │ │
│  │  │ Claude API      │           │ (Future)            │  │ │
│  │  └─────────────────┘           └─────────────────────┘  │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Technology Stack

#### Frontend
- **React 18.3.1**: Modern UI framework with hooks and functional components
- **TypeScript 5.5.3**: Type safety and enhanced developer experience
- **Tailwind CSS 3.4.1**: Utility-first CSS framework for rapid UI development
- **Vite 5.4.2**: Fast build tool and development server
- **Lucide React**: Consistent icon library

#### Backend
- **Node.js**: JavaScript runtime environment
- **Express 4.18.2**: Web application framework
- **CORS**: Cross-origin resource sharing middleware
- **dotenv**: Environment variable management

#### Development Tools
- **ESLint**: Code linting and quality enforcement
- **TypeScript ESLint**: TypeScript-specific linting rules
- **Concurrently**: Parallel script execution for development

### 2.3 System Components

#### 2.3.1 Frontend Components
- **ChatInterface**: Main application interface managing conversation flow
- **ConfigModal**: API configuration and provider setup
- **MessageBubble**: Individual message rendering with persona-specific styling
- **LLMOrchestrator**: Service layer for backend communication

#### 2.3.2 Backend Modules
- **Orchestration Engine**: Core logic for managing AI persona interactions
- **Persona Management**: System prompts and personality definitions
- **Flow Controller**: Dynamic expert selection and conversation management
- **API Integration**: Unified interface for multiple LLM providers

---

## 3. Codebase Structure

### 3.1 Directory Structure

```
claude-research-council/
├── src/                          # Frontend source code
│   ├── components/               # React components
│   │   ├── ChatInterface.tsx     # Main chat interface
│   │   ├── ConfigModal.tsx       # API configuration modal
│   │   └── MessageBubble.tsx     # Message display component
│   ├── services/                 # Frontend services
│   │   └── orchestrator.ts       # LLM orchestration service
│   ├── types/                    # TypeScript type definitions
│   │   └── index.ts              # Core interfaces
│   ├── App.tsx                   # Root application component
│   ├── main.tsx                  # Application entry point
│   └── index.css                 # Global styles
├── server/                       # Backend source code
│   └── index.js                  # Express server and orchestration logic
├── public/                       # Static assets
├── package.json                  # Project dependencies and scripts
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── README.md                    # Project documentation
```

### 3.2 Key Files and Responsibilities

#### 3.2.1 Frontend Files

**`src/App.tsx`**
- Root component that renders the main ChatInterface
- Minimal wrapper for the application

**`src/components/ChatInterface.tsx`**
- Primary user interface component
- Manages conversation state and user interactions
- Handles message sending and orchestration coordination
- Integrates with LLMOrchestrator service

**`src/components/ConfigModal.tsx`**
- API configuration interface
- Provider selection (Anthropic/OpenRouter)
- Connection testing functionality
- Educational content about the research process

**`src/components/MessageBubble.tsx`**
- Individual message rendering
- Persona-specific styling and icons
- Round labeling and progress indicators
- Loading state management

**`src/services/orchestrator.ts`**
- Frontend service for backend communication
- API request/response handling
- Error management and retry logic
- Type-safe interface to orchestration engine

**`src/types/index.ts`**
- Core TypeScript interfaces
- Message, LLMResponse, and APIConfig types
- Ensures type safety across the application

#### 3.2.2 Backend Files

**`server/index.js`**
- Express server setup and middleware configuration
- Complete orchestration engine implementation
- LLM API integration (Anthropic Claude)
- Persona management and system prompts
- Dynamic flow control and expert selection
- Response synthesis and technical planning

### 3.3 Naming Conventions

#### 3.3.1 Components
- **PascalCase** for React components (`ChatInterface`, `ConfigModal`)
- **camelCase** for component props and local variables
- **kebab-case** for CSS classes and file names where appropriate

#### 3.3.2 Functions and Variables
- **camelCase** for functions and variables (`handleSendMessage`, `isConfigured`)
- **UPPER_SNAKE_CASE** for constants (`MAX_MESSAGES`, `API_ENDPOINTS`)
- Descriptive names that clearly indicate purpose

#### 3.3.3 Types and Interfaces
- **PascalCase** for TypeScript interfaces (`Message`, `APIConfig`)
- **camelCase** for interface properties
- Descriptive names that indicate data structure purpose

---

## 4. Core Functionalities

### 4.1 Orchestration Logic

#### 4.1.1 Dynamic Expert Selection

The orchestration engine implements intelligent expert selection through the `orchestrator` persona:

```javascript
// Core orchestration flow in server/index.js
async function orchestrateResearchSession(messages, config) {
  // 1. Session Opening
  const orchestratorResponse = await callLLM(
    debateHistory, config, 'orchestrator', 0, []
  );
  
  // 2. Initial Round - All experts contribute
  for (const persona of ['analyst', 'creative', 'practical', 'philosopher']) {
    const response = await callLLM(debateHistory, config, persona, 1, allResponses);
    // Track responses and update history
  }
  
  // 3. Dynamic Orchestrator-Driven Flow
  while (debateActive && totalMessages < maxMessages) {
    // Orchestrator evaluates and selects next speaker
    const orchestratorManagement = await callLLM(
      debateHistory, config, 'orchestrator', dynamicRound, allResponses
    );
    
    // Parse decision and custom prompt
    const nextSpeaker = extractNextSpeaker(orchestratorManagement.content);
    const customPrompt = extractCustomPrompt(orchestratorManagement.content);
    
    // Selected persona responds with custom guidance
    const personaResponse = await callLLM(
      debateHistory, config, nextSpeaker, dynamicRound + 1, 
      allResponses, customPrompt
    );
  }
}
```

#### 4.1.2 System Prompt Architecture

Each persona has carefully crafted system prompts that define their expertise and behavior:

```javascript
const systemPrompts = {
  orchestrator: {
    initiate: `You are the Orchestrator — the central coordinator...`,
    manage: `You are the Orchestrator — the intelligent flow manager...`
  },
  analyst: {
    initial: "You are Dr. Claude-Analyst, a methodical research scientist...",
    dynamic: "You are Dr. Claude-Analyst... Focus on the specific direction..."
  },
  // Additional personas...
};
```

### 4.2 Expert Persona Modules

#### 4.2.1 Core Expert Personas

**Dr. Claude-Analyst**
- **Expertise**: Methodological frameworks, statistical validation, evidence-based reasoning
- **Focus**: Data requirements, measurable outcomes, research frameworks
- **System Prompt**: Emphasizes analytical rigor and empirical validation

**Dr. Claude-Creative**
- **Expertise**: Innovation, paradigm-shifting approaches, interdisciplinary connections
- **Focus**: Unconventional angles, breakthrough possibilities, innovative methodologies
- **System Prompt**: Encourages creative thinking and novel approaches

**Dr. Claude-Practical**
- **Expertise**: Implementation strategies, feasibility analysis, real-world deployment
- **Focus**: Resource requirements, timeline considerations, scalable solutions
- **System Prompt**: Emphasizes practical constraints and actionable outcomes

**Dr. Claude-Philosopher**
- **Expertise**: Theoretical foundations, ethical frameworks, deeper implications
- **Focus**: Underlying assumptions, long-term implications, epistemological foundations
- **System Prompt**: Explores fundamental questions and broader context

#### 4.2.2 Specialized Roles

**Orchestrator**
- **Purpose**: Central coordination and intelligent flow management
- **Capabilities**: Analyzes discussion state, selects next speaker, provides strategic direction
- **Output Format**: Structured decisions with `**NEXT SPEAKER: [persona]**` and `**FOCUS: [instruction]**`

**Dr. Claude-Summarizer**
- **Purpose**: Comprehensive synthesis and analysis
- **Capabilities**: Unlimited-length analysis of entire research session
- **Output**: Standalone research documents suitable for publication

**Dr. Claude-Planner**
- **Purpose**: Technical implementation planning
- **Capabilities**: Generates detailed experimentation plans and implementation roadmaps
- **Output**: Structured technical plans with specific tasks and dependencies

### 4.3 Collaboration Flow

#### 4.3.1 Progressive Development Phases

**Phase 1: Session Opening**
```javascript
// Orchestrator expands research question into detailed framework
const orchestratorResponse = await callLLM(
  debateHistory, config, 'orchestrator', 0, []
);
```

**Phase 2: Initial Analysis**
```javascript
// All four core experts provide foundational perspectives
for (const persona of personas) {
  const response = await callLLM(
    debateHistory, config, persona, 1, allResponses
  );
  personaTurnCount[persona]++;
}
```

**Phase 3: Dynamic Orchestration**
```javascript
// AI-driven expert selection based on research needs
while (debateActive && totalMessages < maxMessages) {
  // Orchestrator management
  const orchestratorManagement = await callLLM(/*...*/);
  
  // Expert response based on orchestrator guidance
  const personaResponse = await callLLM(/*...*/);
}
```

**Phase 4: Comprehensive Synthesis**
```javascript
// Final analysis by dedicated summarizer
const summarizerResponse = await callLLM(
  messages, config, 'summarizer', null, allResponses
);
```

**Phase 5: Technical Planning**
```javascript
// Implementation roadmap generation
const plannerResponse = await callLLM(
  plannerMessages, config, 'planner', null, allResponses
);
```

#### 4.3.2 Round Management

The system tracks conversation rounds and builds context progressively:

```javascript
function buildUserContent(messages, personality, previousResponses, round) {
  if (personality === 'summarizer') {
    // Comprehensive session analysis
    const responsesByRound = {};
    previousResponses.forEach(resp => {
      if (!responsesByRound[resp.round]) {
        responsesByRound[resp.round] = [];
      }
      responsesByRound[resp.round].push(resp);
    });
    
    // Build complete conversation analysis
    let fullConversationAnalysis = `ORIGINAL RESEARCH QUESTION: ${lastUserMessage?.content}`;
    // ... detailed context building
  } else {
    // Build context from previous rounds
    let responseSummary = previousResponses.map(resp => 
      `**Dr. Claude-${resp.model.toUpperCase()}** (Round ${resp.round}):\n${resp.content}`
    ).join('\n\n');
    
    return `Original Research Question: ${lastUserMessage?.content}
PREVIOUS ROUNDS ANALYSIS:${responseSummary}
Now provide your Round ${round} analysis...`;
  }
}
```

### 4.4 Synthesis Mechanism

#### 4.4.1 Comprehensive Analysis Engine

The summarizer performs deep analysis of the entire research session:

```javascript
// Summarizer system prompt
const summarizerPrompt = `You are Dr. Claude-Summarizer, the senior research synthesis expert. 
Produce a concise, actionable summary of the collaborative debate focusing on:
- Key ideas and decisions
- Technical considerations  
- Major breakthroughs or shifts`;
```

#### 4.4.2 Context Aggregation

The system aggregates all responses by round for comprehensive analysis:

```javascript
const responsesByRound = {};
previousResponses.forEach(resp => {
  if (!responsesByRound[resp.round]) {
    responsesByRound[resp.round] = [];
  }
  responsesByRound[resp.round].push(resp);
});

Object.keys(responsesByRound).sort().forEach(roundNum => {
  fullConversationAnalysis += `\n=== ROUND ${roundNum} ===\n`;
  responsesByRound[roundNum].forEach(resp => {
    fullConversationAnalysis += `\n**DR. CLAUDE-${resp.model.toUpperCase()}**:\n${resp.content}\n\n`;
  });
});
```

### 4.5 Documentation Generation

#### 4.5.1 Technical Planning Engine

The planner generates structured implementation plans:

```javascript
const plannerPrompt = `You are Dr. Claude-Planner, the technical planning expert. 
Generate a clear Experimentation Plan following this template:

3.2 Experiment Design
**Methodology:** Experiment approach
**Variables:** Independent and dependent variables
**Control Group:** Baseline for comparison
**Data Collection:** What data will be collected

3.3 Implementation Steps
**Detailed Tasks:** For each developer role (Frontend, Backend, Architect, Tester)
**Dependencies:** Required libraries, APIs, datasets
**Code Repositories/Branches:** Repo details and branch strategy

4. Risks and Mitigation Strategies
**Technical Risks:** Performance, integration, scalability issues
**Data Risks:** Data quality, privacy, availability concerns
**Operational Risks:** Deployment, maintenance, adoption challenges`;
```

#### 4.5.2 Output Formatting

The system ensures professional output formatting through structured templates and consistent styling across all generated documents.

---

## 5. Data Flow & State Management

### 5.1 Data Flow Architecture

```
User Input → Frontend State → API Request → Backend Processing → LLM APIs → Response Processing → Frontend Update
```

#### 5.1.1 Frontend Data Flow

```typescript
// ChatInterface.tsx - Main data flow
const handleSendMessage = async () => {
  // 1. Create user message
  const userMessage: Message = {
    id: Date.now().toString(),
    content: inputValue.trim(),
    sender: 'user',
    timestamp: new Date()
  };

  // 2. Update UI with user message and loading state
  setMessages(prev => [...prev, userMessage, createLoadingMessage('orchestrator', 0)]);
  
  // 3. Call orchestration service
  const responses = await orchestrator.current!.orchestrateConversation([...messages, userMessage]);
  
  // 4. Process and display responses
  const chatMessages: Message[] = [userMessage];
  for (const r of responses) {
    chatMessages.push({
      id: `${Date.now()}-${r.model}-${r.round}`,
      content: r.error || r.content,
      sender: r.model as Message['sender'],
      timestamp: new Date(),
      round: r.round
    });
  }
  setMessages(chatMessages);
};
```

#### 5.1.2 Backend Data Flow

```javascript
// server/index.js - Orchestration flow
app.post('/api/chat', async (req, res) => {
  const { messages, config } = req.body;
  
  let allResponses = [];
  let debateHistory = [...messages];
  
  // 1. Orchestrator opens session
  const orchestratorResponse = await callLLM(debateHistory, config, 'orchestrator', 0, []);
  allResponses.push(orchestratorResponse);
  debateHistory.push({ sender: 'orchestrator', content: orchestratorResponse.content });
  
  // 2. Initial round with all personas
  for (const persona of personas) {
    const response = await callLLM(debateHistory, config, persona, 1, allResponses);
    allResponses.push(response);
    debateHistory.push({ sender: persona, content: response.content });
  }
  
  // 3. Dynamic orchestration phase
  while (debateActive && totalMessages < maxMessages) {
    // Orchestrator management
    const orchestratorManagement = await callLLM(/*...*/);
    const nextSpeaker = extractNextSpeaker(orchestratorManagement.content);
    
    // Selected persona response
    const personaResponse = await callLLM(/*...*/);
    allResponses.push(personaResponse);
  }
  
  // 4. Final synthesis and planning
  const summarizerResponse = await callLLM(messages, config, 'summarizer', null, allResponses);
  const plannerResponse = await callLLM(plannerMessages, config, 'planner', null, allResponses);
  
  res.json({ responses: allResponses });
});
```

### 5.2 State Management

#### 5.2.1 Frontend State

**ChatInterface Component State:**
```typescript
const [messages, setMessages] = useState<Message[]>([]);           // Conversation history
const [inputValue, setInputValue] = useState('');                  // Current input
const [isLoading, setIsLoading] = useState(false);                 // Loading state
const [isConfigOpen, setIsConfigOpen] = useState(false);           // Modal state
const [config, setConfig] = useState<APIConfig>({                  // API configuration
  provider: 'anthropic',
  apiKey: ''
});
```

**State Updates:**
- Messages are immutably updated using React's `useState`
- Loading states provide user feedback during API calls
- Configuration is persisted in component state (could be enhanced with localStorage)

#### 5.2.2 Backend State

**Session State Management:**
```javascript
let allResponses = [];              // Accumulates all AI responses
let debateHistory = [...messages];  // Maintains conversation context
let personaTurnCount = {};          // Tracks expert participation
let dynamicRound = 1;               // Current orchestration round
```

**Context Building:**
- Each API call receives complete conversation history
- Responses are accumulated for comprehensive synthesis
- Round tracking enables progressive development

### 5.3 Error Handling

#### 5.3.1 Frontend Error Handling

```typescript
// LLMOrchestrator service error handling
async orchestrateConversation(messages: Message[]): Promise<LLMResponse[]> {
  try {
    const response = await fetch(`${this.baseURL}/chat`, {/*...*/});
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }
    
    return data.responses;
  } catch (error) {
    console.error('Orchestration error:', error);
    
    // Return error responses for all personalities
    return [
      { model: 'analyst', content: '', error: error.message },
      { model: 'creative', content: '', error: error.message },
      // ... other personas
    ];
  }
}
```

#### 5.3.2 Backend Error Handling

```javascript
// Comprehensive error handling in API calls
async function callAnthropic(messages, apiKey, personality, round, previousResponses, customPrompt) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {/*...*/});
    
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
```

### 5.4 Logging and Monitoring

#### 5.4.1 Server Logging

```javascript
console.log('Processing dynamic orchestrated research development with', config.provider);
console.log('Starting initial round with all four personas...');
console.log('Starting dynamic orchestrator-driven phase...');
console.log('Generating final concise summary...');
console.log('Orchestrated research development completed');
```

#### 5.4.2 Error Logging

```javascript
console.error('Research development orchestration error:', error);
console.error('Anthropic API test error:', error);
console.error(`Anthropic ${personality} API Error:`, error);
```

---

## 6. Deployment & Environment

### 6.1 Local Development Setup

#### 6.1.1 Prerequisites

- **Node.js 18+**: JavaScript runtime environment
- **npm**: Package manager (comes with Node.js)
- **API Key**: Anthropic Claude API key or OpenRouter API key

#### 6.1.2 Installation Steps

```bash
# 1. Clone the repository
git clone <repository-url>
cd claude-research-council

# 2. Install dependencies
npm install

# 3. Start the development environment
npm run dev
```

#### 6.1.3 Development Scripts

```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "client": "vite",
    "server": "node server/index.js",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### 6.2 Environment Configuration

#### 6.2.1 Environment Variables

The application uses environment variables for configuration:

```bash
# Optional - for server configuration
PORT=3001                    # Backend server port
NODE_ENV=development         # Environment mode
```

#### 6.2.2 API Configuration

API keys are configured through the application interface:

1. **Anthropic Claude**:
   - Create account at [Anthropic Console](https://console.anthropic.com/)
   - Navigate to [API Keys](https://console.anthropic.com/settings/keys)
   - Create and copy API key
   - Format: `sk-ant-api-...`

2. **OpenRouter** (Future):
   - Create account at [OpenRouter](https://openrouter.ai/)
   - Navigate to [API Keys](https://openrouter.ai/keys)
   - Create and copy API key

### 6.3 Production Deployment

#### 6.3.1 Build Process

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

#### 6.3.2 Deployment Considerations

**Frontend Deployment:**
- Static files generated in `dist/` directory
- Can be deployed to any static hosting service (Netlify, Vercel, AWS S3)
- Requires proxy configuration for API routes

**Backend Deployment:**
- Node.js server deployment (Heroku, AWS EC2, DigitalOcean)
- Environment variables for production configuration
- CORS configuration for production domains

**Full-Stack Deployment:**
- Consider containerization with Docker
- Reverse proxy setup (Nginx) for production
- SSL/TLS certificate configuration

### 6.4 Development Workflow

#### 6.4.1 Development Server

```bash
npm run dev
```

This command starts:
- **Frontend**: Vite development server on `http://localhost:5173`
- **Backend**: Express server on `http://localhost:3001`
- **Proxy**: Vite proxies `/api` requests to backend

#### 6.4.2 Hot Reload

- Frontend changes trigger automatic browser refresh
- Backend changes require manual server restart
- Consider using `nodemon` for backend hot reload in development

---

## 7. Best Practices & Conventions

### 7.1 Code Quality Standards

#### 7.1.1 TypeScript Usage

**Strict Type Safety:**
```typescript
// Good: Explicit typing
interface Message {
  id: string;
  content: string;
  sender: 'user' | 'analyst' | 'creative' | 'practical' | 'philosopher' | 'summarizer' | 'orchestrator' | 'planner';
  timestamp: Date;
  isLoading?: boolean;
  round?: number | string;
}

// Good: Type guards
const isValidSender = (sender: string): sender is Message['sender'] => {
  return ['user', 'analyst', 'creative', 'practical', 'philosopher', 'summarizer', 'orchestrator', 'planner'].includes(sender);
};
```

**Avoid Any Types:**
```typescript
// Bad
const response: any = await fetch('/api/chat');

// Good
const response: Response = await fetch('/api/chat');
const data: { responses: LLMResponse[] } = await response.json();
```

#### 7.1.2 React Best Practices

**Functional Components with Hooks:**
```typescript
// Good: Functional component with proper typing
export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  
  const handleSendMessage = useCallback(async () => {
    // Implementation
  }, [messages, config]);
  
  return (
    <div className="chat-interface">
      {/* JSX */}
    </div>
  );
};
```

**State Management:**
```typescript
// Good: Immutable state updates
setMessages(prev => [...prev, newMessage]);

// Bad: Direct mutation
messages.push(newMessage);
setMessages(messages);
```

#### 7.1.3 Error Handling Patterns

**Comprehensive Error Handling:**
```typescript
// Good: Specific error handling
try {
  const response = await orchestrator.orchestrateConversation(messages);
  setMessages(response);
} catch (error) {
  if (error instanceof NetworkError) {
    showNetworkErrorMessage();
  } else if (error instanceof APIError) {
    showAPIErrorMessage(error.message);
  } else {
    showGenericErrorMessage();
  }
  console.error('Orchestration failed:', error);
}
```

### 7.2 Performance Considerations

#### 7.2.1 Frontend Optimization

**Component Optimization:**
```typescript
// Use React.memo for expensive components
export const MessageBubble = React.memo<MessageBubbleProps>(({ message }) => {
  // Component implementation
});

// Use useCallback for event handlers
const handleSendMessage = useCallback(async () => {
  // Implementation
}, [inputValue, config]);
```

**Bundle Optimization:**
```typescript
// Lazy loading for large components
const ConfigModal = React.lazy(() => import('./ConfigModal'));

// Code splitting at route level
const AdminPanel = React.lazy(() => import('./AdminPanel'));
```

#### 7.2.2 Backend Optimization

**API Response Optimization:**
```javascript
// Stream responses for large content
app.get('/api/chat/stream', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/plain',
    'Transfer-Encoding': 'chunked'
  });
  
  // Stream response chunks
  orchestrateConversation(req.body)
    .then(responses => {
      responses.forEach(response => {
        res.write(JSON.stringify(response) + '\n');
      });
      res.end();
    });
});
```

### 7.3 Security Considerations

#### 7.3.1 API Key Management

**Secure Storage:**
```typescript
// Good: Client-side temporary storage
const [config, setConfig] = useState<APIConfig>({
  provider: 'anthropic',
  apiKey: '' // Never persist in localStorage
});

// Consider: Encrypted storage for production
const encryptedConfig = encrypt(config, userPassword);
```

**Server-Side Validation:**
```javascript
// Validate API keys before use
function validateAnthropicKey(apiKey) {
  if (!apiKey || typeof apiKey !== 'string') {
    throw new Error('Invalid API key format');
  }
  
  if (!apiKey.startsWith('sk-ant-') || apiKey.length < 20) {
    throw new Error('Invalid Anthropic API key format');
  }
  
  return true;
}
```

#### 7.3.2 Input Validation

**Request Validation:**
```javascript
// Validate incoming requests
app.post('/api/chat', (req, res) => {
  const { messages, config } = req.body;
  
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }
  
  if (!config?.apiKey || !config?.provider) {
    return res.status(400).json({ error: 'Missing API configuration' });
  }
  
  // Process request
});
```

#### 7.3.3 Rate Limiting

**API Rate Limiting:**
```javascript
// Implement rate limiting for API endpoints
const rateLimit = require('express-rate-limit');

const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: 'Too many research sessions, please try again later.'
});

app.use('/api/chat', chatLimiter);
```

### 7.4 Testing Strategy

#### 7.4.1 Unit Testing

**Component Testing:**
```typescript
// Example test structure
describe('ChatInterface', () => {
  it('should send message when form is submitted', async () => {
    const mockOrchestrator = jest.fn();
    render(<ChatInterface orchestrator={mockOrchestrator} />);
    
    const input = screen.getByPlaceholderText(/research question/i);
    const button = screen.getByRole('button', { name: /develop/i });
    
    fireEvent.change(input, { target: { value: 'Test research question' } });
    fireEvent.click(button);
    
    expect(mockOrchestrator).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          content: 'Test research question',
          sender: 'user'
        })
      ])
    );
  });
});
```

#### 7.4.2 Integration Testing

**API Testing:**
```javascript
// Test orchestration endpoints
describe('Orchestration API', () => {
  it('should orchestrate research conversation', async () => {
    const response = await request(app)
      .post('/api/chat')
      .send({
        messages: [{ content: 'Test question', sender: 'user' }],
        config: { provider: 'anthropic', apiKey: 'test-key' }
      });
    
    expect(response.status).toBe(200);
    expect(response.body.responses).toHaveLength(7); // All personas + orchestrator
  });
});
```

---

## 8. Future Development Roadmap

### 8.1 Technical Improvements

#### 8.1.1 Architecture Enhancements

**Microservices Architecture:**
- Separate orchestration engine into dedicated service
- Independent scaling of persona processing
- Message queue for asynchronous processing

**Database Integration:**
- Persistent conversation storage
- User session management
- Research project organization

**Caching Layer:**
- Redis for response caching
- Reduce API calls for similar queries
- Improve response times

#### 8.1.2 Performance Optimizations

**Streaming Responses:**
```typescript
// Implement real-time streaming
const streamOrchestration = async (messages: Message[]) => {
  const eventSource = new EventSource('/api/chat/stream');
  
  eventSource.onmessage = (event) => {
    const response = JSON.parse(event.data);
    updateMessages(response);
  };
};
```

**Parallel Processing:**
```javascript
// Process independent personas in parallel
const initialResponses = await Promise.all([
  callLLM(debateHistory, config, 'analyst', 1, allResponses),
  callLLM(debateHistory, config, 'creative', 1, allResponses),
  callLLM(debateHistory, config, 'practical', 1, allResponses),
  callLLM(debateHistory, config, 'philosopher', 1, allResponses)
]);
```

### 8.2 Feature Enhancements

#### 8.2.1 Advanced Orchestration

**Machine Learning Integration:**
- Train models on successful research patterns
- Predictive expert selection
- Automated quality assessment

**Custom Persona Creation:**
- User-defined expert personas
- Domain-specific expertise
- Persona performance analytics

#### 8.2.2 Collaboration Features

**Multi-User Sessions:**
- Real-time collaborative research
- Human expert integration
- Voting and consensus mechanisms

**Research Project Management:**
- Project templates and workflows
- Version control for research iterations
- Export to academic formats

#### 8.2.3 Integration Capabilities

**External Tool Integration:**
- Literature search APIs (PubMed, arXiv)
- Data analysis tools integration
- Citation management systems

**Export Formats:**
- LaTeX document generation
- Academic paper templates
- Presentation slide generation

### 8.3 Scalability Considerations

#### 8.3.1 Infrastructure Scaling

**Horizontal Scaling:**
- Load balancer configuration
- Container orchestration (Kubernetes)
- Auto-scaling based on demand

**Database Scaling:**
- Read replicas for query optimization
- Sharding strategies for large datasets
- Caching layers for frequently accessed data

#### 8.3.2 API Management

**Rate Limiting and Quotas:**
- User-based API quotas
- Premium tier with higher limits
- Usage analytics and billing

**Multi-Provider Support:**
- OpenRouter integration completion
- Google Gemini integration
- Provider failover mechanisms

### 8.4 Security Enhancements

#### 8.4.1 Authentication and Authorization

**User Management:**
- JWT-based authentication
- Role-based access control
- OAuth integration (Google, GitHub)

**API Security:**
- API key rotation mechanisms
- Encrypted API key storage
- Audit logging for security events

#### 8.4.2 Data Protection

**Privacy Controls:**
- Data retention policies
- User data export/deletion
- GDPR compliance features

**Content Security:**
- Input sanitization and validation
- Output content filtering
- Malicious prompt detection

---

## 9. Developer Onboarding Notes

### 9.1 Getting Started

#### 9.1.1 First Steps for New Developers

1. **Environment Setup:**
   ```bash
   # Clone and setup
   git clone <repository-url>
   cd claude-research-council
   npm install
   
   # Get API key from Anthropic
   # Start development server
   npm run dev
   ```

2. **Code Exploration Path:**
   - Start with `src/App.tsx` to understand the application entry point
   - Examine `src/components/ChatInterface.tsx` for main UI logic
   - Study `server/index.js` for orchestration engine implementation
   - Review `src/types/index.ts` for data structures

3. **Test the System:**
   - Configure API key through the UI
   - Submit a simple research question
   - Observe the orchestration flow in browser dev tools
   - Check server logs for backend processing

#### 9.1.2 Key Concepts to Understand

**Orchestration Pattern:**
- Central coordinator manages expert selection
- Dynamic flow based on conversation state
- Progressive development through rounds

**Persona System:**
- Each AI persona has distinct expertise and prompts
- System prompts define personality and behavior
- Context building maintains conversation coherence

**Progressive Development:**
- Initial round: all experts contribute foundational perspectives
- Dynamic rounds: orchestrator selects experts strategically
- Synthesis: comprehensive analysis of entire session
- Planning: technical implementation roadmap

### 9.2 Development Workflow

#### 9.2.1 Feature Development Process

1. **Planning Phase:**
   - Understand the feature requirements
   - Identify affected components (frontend/backend)
   - Consider impact on orchestration flow

2. **Implementation Phase:**
   - Create feature branch from main
   - Implement frontend changes first (UI/UX)
   - Add backend logic for new functionality
   - Update type definitions as needed

3. **Testing Phase:**
   - Test with real API calls
   - Verify orchestration flow integrity
   - Check error handling scenarios
   - Validate UI responsiveness

4. **Integration Phase:**
   - Ensure compatibility with existing features
   - Update documentation
   - Create pull request with detailed description

#### 9.2.2 Common Development Tasks

**Adding New Persona:**
```javascript
// 1. Add to system prompts
const systemPrompts = {
  // ... existing personas
  newPersona: {
    initial: "You are Dr. Claude-NewPersona, an expert in...",
    dynamic: "You are Dr. Claude-NewPersona... Focus on..."
  }
};

// 2. Add to persona list
const personas = ['analyst', 'creative', 'practical', 'philosopher', 'newPersona'];

// 3. Update frontend types
type PersonaSender = 'user' | 'analyst' | 'creative' | 'practical' | 'philosopher' | 'newPersona' | 'summarizer' | 'orchestrator' | 'planner';

// 4. Add UI styling
const modelColors = {
  // ... existing colors
  newPersona: 'bg-orange-500 border-orange-200'
};
```

**Modifying Orchestration Logic:**
```javascript
// Understand the flow before making changes
// 1. Session opening (orchestrator)
// 2. Initial round (all core personas)
// 3. Dynamic rounds (orchestrator-driven)
// 4. Synthesis (summarizer)
// 5. Planning (planner)

// Make changes incrementally and test thoroughly
```

### 9.3 Debugging and Troubleshooting

#### 9.3.1 Common Issues

**API Connection Problems:**
- Verify API key format and validity
- Check network connectivity
- Review CORS configuration
- Examine server logs for detailed errors

**Orchestration Flow Issues:**
- Check system prompt formatting
- Verify persona selection logic
- Review context building functions
- Monitor conversation state management

**Frontend State Issues:**
- Use React Developer Tools
- Check component re-rendering patterns
- Verify state update immutability
- Review useEffect dependencies

#### 9.3.2 Debugging Tools

**Backend Debugging:**
```javascript
// Add detailed logging
console.log('Orchestration state:', {
  round: dynamicRound,
  totalMessages,
  personaTurnCount,
  nextSpeaker
});

// Use debugger statements
debugger; // Pauses execution in Node.js inspector
```

**Frontend Debugging:**
```typescript
// React Developer Tools
// Browser DevTools Console
console.log('Component state:', { messages, isLoading, config });

// Network tab for API calls
// Performance tab for optimization
```

### 9.4 Code Review Guidelines

#### 9.4.1 Review Checklist

**Functionality:**
- [ ] Feature works as intended
- [ ] Error handling is comprehensive
- [ ] Edge cases are considered
- [ ] Performance impact is minimal

**Code Quality:**
- [ ] TypeScript types are properly defined
- [ ] Functions are focused and single-purpose
- [ ] Variable names are descriptive
- [ ] Comments explain complex logic

**Integration:**
- [ ] Changes don't break existing functionality
- [ ] Orchestration flow remains intact
- [ ] UI/UX is consistent with design
- [ ] API contracts are maintained

#### 9.4.2 Best Practices for Contributors

**Commit Messages:**
```bash
# Good commit messages
feat: add support for custom research templates
fix: resolve orchestrator selection logic bug
docs: update API documentation for new endpoints
refactor: simplify persona management code
```

**Pull Request Description:**
```markdown
## Description
Brief description of changes

## Changes Made
- List of specific changes
- Impact on existing functionality
- New features added

## Testing
- How the changes were tested
- Edge cases considered
- Performance impact

## Screenshots (if applicable)
- Before/after UI changes
```

---

## 10. Appendices

### 10.1 Glossary of Terms

**Orchestrator**: Central AI coordinator that manages the research development flow and selects which expert should contribute next based on the evolving conversation needs.

**Persona**: Specialized AI expert with distinct expertise domain and system prompts that define their analytical approach and contribution style.

**Progressive Development**: The iterative process where each round builds upon previous insights, creating increasingly sophisticated research analysis.

**Dynamic Orchestration**: AI-driven expert selection where the orchestrator intelligently chooses which persona should speak next based on conversation state and research needs.

**Synthesis**: Comprehensive analysis performed by the summarizer persona that reviews the entire research session and creates standalone documentation.

**Round**: A phase in the research development process, including initial analysis, dynamic responses, synthesis, and planning phases.

**System Prompt**: Carefully crafted instructions that define each AI persona's expertise, behavior, and analytical approach.

**Context Building**: The process of aggregating previous conversation history and responses to provide comprehensive background for each AI persona.

### 10.2 API Endpoints

#### 10.2.1 Core Endpoints

**POST /api/chat**
- **Purpose**: Main orchestration endpoint for research development
- **Request Body**:
  ```json
  {
    "messages": [
      {
        "content": "Research question or topic",
        "sender": "user"
      }
    ],
    "config": {
      "provider": "anthropic",
      "apiKey": "sk-ant-api-..."
    }
  }
  ```
- **Response**:
  ```json
  {
    "responses": [
      {
        "model": "orchestrator",
        "content": "Session opening content...",
        "round": "opening",
        "success": true,
        "usedModel": "claude-3-haiku-20240307"
      }
    ]
  }
  ```

**GET /api/health**
- **Purpose**: Health check endpoint
- **Response**:
  ```json
  {
    "status": "OK",
    "message": "Claude Research Council API is running"
  }
  ```

#### 10.2.2 Testing Endpoints

**POST /api/test/anthropic**
- **Purpose**: Test Anthropic API connection
- **Request Body**:
  ```json
  {
    "config": {
      "apiKey": "sk-ant-api-..."
    }
  }
  ```
- **Response**:
  ```json
  {
    "model": "anthropic",
    "content": "Test successful - Anthropic API key is valid"
  }
  ```

**POST /api/test/openrouter**
- **Purpose**: Test OpenRouter API connection (future implementation)
- **Request Body**:
  ```json
  {
    "config": {
      "apiKey": "openrouter-key..."
    }
  }
  ```

### 10.3 Sequence Diagrams

#### 10.3.1 Research Development Flow

```
User → Frontend → Backend → Anthropic API

1. User submits research question
   User → ChatInterface: Submit question
   ChatInterface → LLMOrchestrator: orchestrateConversation()
   LLMOrchestrator → Backend: POST /api/chat

2. Session Opening
   Backend → Anthropic: Call orchestrator persona
   Anthropic → Backend: Session framework
   Backend → Frontend: Orchestrator response

3. Initial Analysis Round
   Backend → Anthropic: Call analyst persona
   Backend → Anthropic: Call creative persona  
   Backend → Anthropic: Call practical persona
   Backend → Anthropic: Call philosopher persona
   Anthropic → Backend: All initial responses
   Backend → Frontend: Initial analysis complete

4. Dynamic Orchestration Phase
   Loop:
     Backend → Anthropic: Orchestrator management
     Anthropic → Backend: Next speaker selection
     Backend → Anthropic: Selected persona response
     Anthropic → Backend: Persona analysis
   Until: Conversation complete or message limit

5. Synthesis and Planning
   Backend → Anthropic: Summarizer analysis
   Backend → Anthropic: Planner roadmap
   Anthropic → Backend: Final outputs
   Backend → Frontend: Complete research development

6. Display Results
   Frontend → User: Show all responses with round labels
```

#### 10.3.2 Error Handling Flow

```
Frontend → Backend → API → Error Recovery

1. API Error Occurs
   Backend → API: Request fails
   API → Backend: Error response
   Backend: Log error details

2. Error Processing
   Backend: Create error response object
   Backend: Maintain conversation flow
   Backend → Frontend: Error response with context

3. Frontend Error Handling
   Frontend: Display error message
   Frontend: Maintain UI state
   Frontend: Allow user retry
```

### 10.4 Configuration Examples

#### 10.4.1 Development Configuration

**package.json scripts:**
```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "client": "vite --host 0.0.0.0 --port 5173",
    "server": "NODE_ENV=development node server/index.js",
    "build": "vite build",
    "preview": "vite preview --port 4173"
  }
}
```

**vite.config.ts:**
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
```

#### 10.4.2 Production Configuration

**Environment Variables:**
```bash
NODE_ENV=production
PORT=3001
CORS_ORIGIN=https://your-domain.com
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        root /var/www/claude-research-council/dist;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 10.5 Troubleshooting Guide

#### 10.5.1 Common Issues and Solutions

**Issue: API Key Invalid**
- **Symptoms**: 401 errors, "Invalid API key" messages
- **Solutions**: 
  - Verify API key format (Anthropic: `sk-ant-api-...`)
  - Check key permissions in provider console
  - Ensure key is not expired

**Issue: CORS Errors**
- **Symptoms**: Browser console CORS errors
- **Solutions**:
  - Verify CORS configuration in server
  - Check frontend proxy configuration
  - Ensure proper headers in API responses

**Issue: Orchestration Flow Breaks**
- **Symptoms**: Missing responses, incomplete conversations
- **Solutions**:
  - Check system prompt formatting
  - Verify persona selection logic
  - Review error handling in orchestration loop

**Issue: Frontend State Inconsistency**
- **Symptoms**: UI not updating, stale data
- **Solutions**:
  - Check React state updates for immutability
  - Verify useEffect dependencies
  - Review component re-rendering logic

#### 10.5.2 Performance Issues

**Issue: Slow API Responses**
- **Solutions**:
  - Implement response caching
  - Optimize system prompts for brevity
  - Consider parallel processing for independent calls

**Issue: Memory Usage**
- **Solutions**:
  - Implement conversation history limits
  - Clear unused state periodically
  - Optimize large response handling

---

## Conclusion

This technical guide provides a comprehensive overview of the Claude Research Council project, covering all aspects from architecture to deployment. The system represents a sophisticated implementation of AI-powered research development, leveraging dynamic orchestration and multi-expert perspectives to produce high-quality research outputs.

The codebase is well-structured and follows modern development practices, making it suitable for professional development teams. The modular architecture allows for easy extension and modification, while the comprehensive error handling ensures robust operation.

For questions or clarifications about any aspect of this guide, please refer to the code comments, README documentation, or reach out to the development team.

---

*Document Version: 1.0*  
*Last Updated: 09/01/2025*  
