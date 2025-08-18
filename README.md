# Claude Research Council – Advanced Research Development Platform

## Overview

Claude Research Council is a collaborative research development platform powered by Anthropic Claude and OpenRouter AI models. It enables users to present a research question and orchestrates a dynamic, multi-expert debate, culminating in a comprehensive, publication-ready synthesis. The system leverages multiple AI personas, each specializing in a unique aspect of research, to progressively build, analyze, and synthesize ideas.

---

## Key Features

- **Dynamic Orchestrator-Driven Debate:** The Orchestrator AI manages the flow, selects which expert should speak next, and adapts the debate in real time.
- **Expert Personas:** Four Claude personas (Analyst, Creative, Practical, Philosopher) contribute specialized perspectives.
- **Comprehensive Summarizer:** A dedicated Summarizer AI produces a deep, standalone synthesis document at the end.
- **Progressive Development:** The workflow mimics real-world collaborative research, with rounds for initial analysis, synthesis, framework development, and final proposal.
- **Unlimited-Length Analysis:** The Summarizer can produce extensive, publication-quality documents.
- **Flexible API Provider Support:** Works with both Anthropic Claude and OpenRouter APIs.

---

## Members (AI Personas)

- **Dr. Claude-Analyst:** Focuses on methodological frameworks, statistical validation, and evidence-based reasoning.
- **Dr. Claude-Creative:** Drives innovation, paradigm-shifting approaches, and interdisciplinary connections.
- **Dr. Claude-Practical:** Specializes in implementation strategies, feasibility analysis, and real-world deployment.
- **Dr. Claude-Philosopher:** Explores theoretical foundations, ethical frameworks, and deeper implications.
- **Dr. Claude-Summarizer:** Synthesizes the entire session into a comprehensive, standalone research document.
- **Orchestrator:** Manages the debate flow, assigns turns, and provides strategic direction.

---

## Workflow

1. **User Input:** The user presents a research question via the chat interface.
2. **Session Opening:** The Orchestrator expands the question into a detailed opening statement, setting context and expectations.
3. **Initial Round:** Each expert persona provides their foundational perspective.
4. **Dynamic Debate:** The Orchestrator analyzes the discussion, chooses the next speaker, and provides specific instructions. Experts respond in turn, building on previous insights.
5. **Comprehensive Synthesis:** The Summarizer reviews the entire session and produces a deep, structured analysis and research proposal.
6. **Output:** All responses are displayed in the chat, with full context, round labels, and expert focus areas.

---

## Technical Architecture

- **Frontend:** React + Tailwind CSS, with Lucide React icons. Main UI in `src/components/ChatInterface.tsx`.
- **Backend:** Node.js + Express server (`server/index.js`), orchestrates API calls to Anthropic/OpenRouter and manages debate logic.
- **Types:** Shared types for messages, responses, and config in `src/types/index.ts`.
- **Orchestration Logic:** The backend dynamically manages rounds, expert turns, and synthesis using the orchestrator and persona prompts.
- **API Proxy:** Vite dev server proxies `/api` requests to the backend.

---

## How to Run

1. **Install dependencies:**
   ```sh
   npm install
   ```
2. **Configure API Keys:**
   - Obtain an Anthropic Claude or OpenRouter API key.
   - Enter your key and provider in the Config Modal in the UI.
3. **Start the development server:**
   ```sh
   npm run dev
   ```
   This runs both the backend and frontend concurrently.

---

## File Structure

- `src/`
  - `App.tsx`, `main.tsx`, `index.css`: Main React app and styles.
  - `components/`: UI components (ChatInterface, MessageBubble, ConfigModal).
  - `services/orchestrator.ts`: Frontend orchestrator service.
  - `types/index.ts`: Shared TypeScript types.
- `server/index.js`: Express backend, orchestrator logic, persona prompts.
- `vite.config.ts`: Vite config with API proxy.
- `package.json`: Scripts and dependencies.

---

## Example Session Flow

1. **User:** "How can AI accelerate drug discovery for rare diseases?"
2. **Orchestrator:** Expands the question, sets context, and outlines research directions.
3. **Analyst:** Provides data-driven analysis and methodological considerations.
4. **Creative:** Suggests innovative approaches and interdisciplinary connections.
5. **Practical:** Discusses feasibility, resources, and implementation strategies.
6. **Philosopher:** Explores ethical, theoretical, and societal implications.
7. **Orchestrator:** Chooses the next expert, poses follow-up questions, and guides the debate.
8. **Experts:** Continue responding in dynamic rounds.
9. **Summarizer:** Produces a comprehensive, publication-ready synthesis document.

---

## Expected Outcomes

- Comprehensive research methodology
- Novel theoretical frameworks
- Detailed implementation roadmap
- Publication-ready research proposal
- Ethical and societal considerations
- Standalone synthesis document

---

## API Providers

- **Anthropic Claude:** Supports Claude 3 Opus, Sonnet, Haiku.
- **OpenRouter:** Supports Anthropic Claude, Llama, Gemini, and more.

---

## License

This project is for research and educational purposes.

---

## Credits

- Powered by Anthropic Claude and OpenRouter APIs.
- UI design with Tailwind CSS and Lucide React icons.

---

## Contact

For questions or contributions, please open an issue or pull request.
