# Mastra Template

## Overview

This repository provides a ready-to-run [Mastra](https://mastra.ai/) project that demonstrates how to orchestrate AI agents, workflows, and tools with observability baked in. The template ships with a weather planning experience powered by an OpenRouter model, Mastra tools, and an MCP server so you can see how each capability fits together.

## Prerequisites

| Requirement        | Details                                                                     |
| ------------------ | --------------------------------------------------------------------------- |
| Node.js            | Version 22 or higher (required by the Mastra CLI).                          |
| npm                | Comes with Node.js and is used to install dependencies.                     |
| Mastra account     | Needed for documentation access and deployments (optional but recommended). |
| OpenRouter account | Required to obtain an API key for model access.                             |
| Langfuse account   | Required if you want hosted observability dashboards.                       |

## Getting Started

1. **Clone and install dependencies**
   ```bash
   git clone <your-fork-url>
   cd mastra-template
   npm install
   ```
2. **Create an environment file**

   Copy the snippet below into a new `.env` file at the project root and fill in the secrets you need:

   ```bash
   NODE_ENV=development
   LOG_LEVEL=info
   DATABASE_URL=postgres://<user>:<password>@<host>:<port>/<database>

   # OpenRouter configuration
   OPENROUTER_API_KEY=<your-openrouter-api-key>
   OPENROUTER_APP_URL=https://your-app-domain.example
   OPENROUTER_APP_NAME=mastra-template

   # Observability exporter (choose "local" or "langfuse")
   OBSERVABILITY_EXPORTER=local
   LANGFUSE_PUBLIC_KEY=<your-langfuse-public-key>
   LANGFUSE_SECRET_KEY=<your-langfuse-secret-key>
   LANGFUSE_BASE_URL=https://cloud.langfuse.com
   ```

   > `DATABASE_URL` is only required when you run the project in production mode. In development Mastra defaults to a local LibSQL database file.

3. **Run the development server**

   ```bash
   npm run dev
   ```

   The `mastra dev` command launches the Mastra runtime, hot-reloads agents and workflows, and exposes them through the CLI UI.

4. **Build or start in production**

   ```bash
   npm run build
   npm run start
   ```

   These commands compile your agents and workflows and boot the production server that uses the configured storage and observability exporters.

## OpenRouter Setup

1. Create or sign in to your [OpenRouter](https://openrouter.ai/) account.
2. Generate an API key under **Dashboard → API Keys**.
3. Set the key in `OPENROUTER_API_KEY` and provide metadata (`OPENROUTER_APP_URL`, `OPENROUTER_APP_NAME`) so OpenRouter can attribute traffic correctly.
4. The template wires the key into the AI SDK provider and a reusable REST client so both agents and tools can call the same model configuration.

## Langfuse & Observability

1. Create or sign in to your [Langfuse](https://langfuse.com/) workspace.
2. Generate a **Public Key** and **Secret Key**.
3. Set `OBSERVABILITY_EXPORTER=langfuse` along with your keys and (optionally) a custom `LANGFUSE_BASE_URL`.
4. Mastra selects the `langfuse` exporter at runtime and forwards traces to Langfuse with always-on sampling. Use `OBSERVABILITY_EXPORTER=local` to fall back to the default console exporter.

## Project Structure

```
src/mastra
├── agents          # Agent definitions
├── constants       # Environment and model constants
├── infrastructure  # Shared clients (OpenRouter, storage, logger, exporters)
├── lib             # Custom libraries (e.g., OpenRouter helper)
├── mcp             # MCP server wiring
├── tools           # Reusable tools backed by external APIs
└── workflows       # Workflow definitions
```

### Agents

The `weatherAgent` demonstrates how to register an agent with instructions, tools, OpenRouter models, and long-term memory. Mastra injects the configured OpenRouter provider and a PostgreSQL-backed memory store in production.

### Workflows

Workflows chain deterministic logic and agent reasoning. The sample `weatherWorkflow` first fetches a forecast, then streams activities from the `weatherAgent`, showing how to combine pure functions with LLM steps.

### Tools

Tools expose deterministic capabilities to agents. The `weatherTool` performs geocoding and fetches live weather data, returning structured JSON that the agent can consume safely.

### MCP Server

The template also registers an MCP server that reuses the same tools so you can expose them to MCP-compatible clients without duplicating logic.

### Observability & Logging

Mastra centralizes logging, storage, and observability in the root `mastra` instance. It toggles between LibSQL and PostgreSQL for storage, switches exporters based on `OBSERVABILITY_EXPORTER`, and uses a shared Pino logger for consistent logs.

## Next Steps

- Add more agents or workflows inside `src/mastra` and register them in `src/mastra/index.ts`.
- Configure deployments with the bundled Vercel deployer or swap in another deployer from the Mastra ecosystem.
- Extend observability by adding additional exporters or sampling strategies.

For more documentation and advanced patterns, visit the [official Mastra docs](https://mastra.ai/docs).
