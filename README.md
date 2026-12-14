# Research council

A web app where several LLM personas discuss a research question in rounds, then produce a summary and an experiment plan. I built it in summer 2025 to experiment with orchestrating multiple agents on top of a single model.

## How it works

1. An orchestrator prompt expands the question into a structured brief: research questions, technical challenges, background and expected outcomes.
2. In round 1, four personas answer from their own angle: analyst, creative, practical and philosopher.
3. In later rounds, the orchestrator writes a custom prompt for whichever persona should speak next, based on the conversation so far.
4. A summarizer condenses the debate, and a planner turns it into an experiment plan.

Calls go through a small Express server that forwards them to the Anthropic Messages API.

## Stack

React and TypeScript (Vite, Tailwind) on the frontend, Node and Express on the backend, Anthropic API.

## Running it

```bash
npm install
npm run dev        # starts the Vite client and the Express server
```

Open the app, click the settings button and paste an Anthropic API key.

## Limitations

- OpenRouter appears in the settings, but only the Anthropic path is implemented.
- Sessions aren't saved; they live in the browser.

More detail on the prompts and flow is in [TECHNICAL_GUIDE.md](TECHNICAL_GUIDE.md).
