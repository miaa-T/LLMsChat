# Claude Research Council

A sophisticated AI-powered research development platform that orchestrates dynamic, multi-expert debates to produce comprehensive, publication-ready research proposals.

## Overview

Claude Research Council leverages multiple AI personas, each specializing in different aspects of research, to progressively build, analyze, and synthesize ideas through structured collaborative sessions. The system features dynamic orchestration where an AI coordinator intelligently selects which expert should contribute next based on the evolving research needs.

## Key Features

- **Dynamic Orchestration**: AI-driven expert selection and flow management
- **Multi-Expert Perspectives**: 5 specialized AI personas with distinct expertise
- **Progressive Development**: Each round builds upon previous insights
- **Comprehensive Synthesis**: Unlimited-length analysis and documentation
- **Technical Planning**: Implementation roadmaps and experimentation plans
- **Professional Output**: Publication-ready research proposals

## AI Research Team

### Core Experts
- **Dr. Claude-Analyst**: Methodological frameworks, statistical validation, evidence-based reasoning
- **Dr. Claude-Creative**: Innovation, paradigm-shifting approaches, interdisciplinary connections  
- **Dr. Claude-Practical**: Implementation strategies, feasibility analysis, real-world deployment
- **Dr. Claude-Philosopher**: Theoretical foundations, ethical frameworks, deeper implications

### Specialized Roles
- **Orchestrator**: Manages debate flow, assigns turns, provides strategic direction
- **Dr. Claude-Summarizer**: Comprehensive synthesis and standalone research document creation
- **Dr. Claude-Planner**: Technical implementation roadmaps and experimentation plans

## Research Development Process

1. **Session Opening**: Orchestrator expands research question into detailed framework
2. **Initial Analysis**: All four core experts provide foundational perspectives
3. **Dynamic Orchestration**: AI-driven expert selection based on research needs
4. **Comprehensive Synthesis**: Deep analysis of entire session
5. **Technical Planning**: Implementation roadmap and experimentation plan

## Technical Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express
- **AI Integration**: Anthropic Claude API with OpenRouter support
- **Real-time Processing**: Dynamic persona management and response orchestration

## Getting Started

### Prerequisites
- Node.js 18+ 
- Anthropic Claude API key or OpenRouter API key

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd claude-research-council
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the application**
   ```bash
   npm run dev
   ```

4. **Configure API access**
   - Open the application in your browser
   - Click "Setup API Key" 
   - Choose your provider (Anthropic or OpenRouter)
   - Enter your API key and test the connection

### API Key Setup

#### Anthropic Claude
1. Create account at [Anthropic Console](https://console.anthropic.com/)
2. Navigate to [API Keys](https://console.anthropic.com/settings/keys)
3. Create and copy your API key

#### OpenRouter
1. Create account at [OpenRouter](https://openrouter.ai/)
2. Navigate to [API Keys](https://openrouter.ai/keys)
3. Create and copy your API key

## Usage

1. **Present Research Question**: Enter your research topic or question
2. **Watch Dynamic Orchestration**: Observe as the AI coordinator selects experts strategically
3. **Review Progressive Development**: See how each expert builds upon previous insights
4. **Receive Comprehensive Output**: Get publication-ready research proposals and technical plans

## Example Research Areas

- AI and machine learning applications
- Scientific methodology and experimental design
- Technology implementation strategies
- Ethical frameworks and societal implications
- Interdisciplinary research approaches
- Innovation and creative problem-solving

## Expected Outcomes

- Comprehensive research methodology with experimental design
- Novel theoretical frameworks from interdisciplinary collaboration
- Detailed implementation roadmap with resource planning
- Publication-ready research proposal
- Ethical considerations and societal implications
- Technical experimentation plans

## Project Structure

```
src/
├── components/          # React UI components
│   ├── ChatInterface.tsx    # Main chat interface
│   ├── ConfigModal.tsx      # API configuration modal
│   └── MessageBubble.tsx    # Message display component
├── services/           # API and orchestration services
│   └── orchestrator.ts     # LLM orchestration service
├── types/              # TypeScript type definitions
│   └── index.ts           # Core interfaces
└── App.tsx            # Main application component

server/
└── index.js           # Express backend with AI orchestration logic
```

## Development

### Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run client` - Start frontend only
- `npm run server` - Start backend only
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Code Quality

The codebase follows professional standards with:
- TypeScript for type safety
- Modular architecture with clear separation of concerns
- Comprehensive error handling
- Clean, documented code with meaningful comments
- Consistent formatting and naming conventions

## API Providers

### Anthropic Claude
- **Models**: Claude 3 Opus, Sonnet, Haiku
- **Features**: Advanced reasoning, long context, ethical alignment
- **Best for**: Complex research analysis and synthesis

### OpenRouter
- **Models**: Multiple providers including Anthropic, Meta, Google
- **Features**: Model diversity, cost optimization
- **Best for**: Experimentation and cost-effective research

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes following the existing code style
4. Test thoroughly
5. Submit a pull request

## License

This project is for research and educational purposes.

## Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Review the documentation
- Check the API provider documentation for connection issues

---

**Powered by Anthropic Claude and OpenRouter APIs**