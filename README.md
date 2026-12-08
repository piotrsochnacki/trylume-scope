# TryLume Scope — Multi-Agent AI Risk & SLA Feasibility Scanner

**TryLume Scope** is a multi-agent AI decision-support application designed to evaluate project proposals, contracts, and SLA feasibility before teams commit budget or engineering capacity.

Instead of relying on a single fragile prompt, TryLume Scope orchestrates parallel specialist AI agents paired with deterministic validation checks, structured JSON schemas, and auditable `GO / NO-GO` decision records.

## Architecture Flow

```mermaid
flowchart LR
    A[Project Brief / SLA Input] --> B[Multi-Agent Debate Loop]
    B --> C[Parallel Specialist Agents<br/>Risk, Legal/SLA, Delivery, Finance]
    C --> D[Deterministic Checks & Policy Veto Gates]
    D --> E[Structured GO / NO-GO Decision + Analytics]
```

## Core Capabilities

- **Multi-Agent Debate Pipeline (`src/services/vertexBoardService.ts`):** Parallel LLM evaluation roles analyzing project scope, SLA bottlenecks, and delivery risks with structured output enforcement.
- **Agent Roster & Knowledge Base (`AgentRosterView`, `KnowledgeBaseView`):** Configurable specialist personas and reusable reference rules for consistent evaluations.
- **Decision History & Risk Analytics (`PastDecisionsView`, `AnalyticsView`):** Persistent audit trail of past `GO / NO-GO` evaluations with risk bottleneck breakdowns.
- **Automated Test Suite (`Vitest`):** Unit and pipeline tests covering the debate loop (`debateLoopPipeline.test.ts`), views, routing, and service worker updates.
- **Container-Ready:** Includes `Dockerfile` and `.dockerignore` for reproducible cloud deployments.

## Tech Stack

- **Framework & UI:** React, TypeScript, TanStack Start / Router, Vite, Tailwind CSS, shadcn/ui
- **AI & Orchestration:** Google Cloud Vertex AI (Gemini), multi-agent debate pipeline, strict JSON schema validation
- **Data & Persistence:** Drizzle ORM, Supabase
- **Testing & Quality:** Vitest, Testing Library, ESLint, Prettier

## Local Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/piotrsochnacki/trylume-scope.git
   cd trylume-scope
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in your Vertex AI / Supabase credentials in `.env` (never commit `.env`).
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Run automated tests:
   ```bash
   npm test
   ```
