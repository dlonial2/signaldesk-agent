# SignalDesk

SignalDesk is an AI incident-response copilot. A responder pastes an alert, log excerpt, or symptom into a chat. The agent extracts recognizable signals, proposes investigation checks, and carries the case context across follow-up questions.

## Cloudflare components

- **LLM:** Llama 3.3 70B through Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
- **Coordination:** Cloudflare Agents SDK `AIChatAgent` runs a bounded, multi-step tool loop. Its `inspectIncident` server tool extracts incident indicators before the model discusses likely causes.
- **User input:** React chat interface; messages stream over the Agent SDK WebSocket connection.
- **Memory/state:** the Durable Object keeps chat messages in SQLite and exposes the latest structured case file as synchronized Agent state.
- **Hosting:** Cloudflare Worker serves the built single-page app and routes `/agents/*` requests to the Durable Object.

The app analyzes only the text the user submits. It does not connect to monitoring systems or make production changes. The deterministic tool outputs signals and candidate checks; the LLM must distinguish those observations from unverified hypotheses.

## Run locally

Requires Node.js 18+ and a Cloudflare account with Workers AI enabled.

```bash
npm install
npm run build
npm run dev
```

Wrangler will ask you to authenticate if needed. To deploy:

```bash
npm run deploy
```

## Example

Try: “We saw a spike in 502s and p95 latency after the payments-api v2.8.1 rollout. What should I check first?”

The tool extracts the 5xx, latency, and deployment signals. The assistant then uses the tool output and chat history to suggest a small set of checks, while labeling causes as hypotheses.

## Submission checklist

1. Create a public GitHub repository named `signaldesk-agent`, then from this folder run:

   ```bash
   git init -b main
   git add .
   git commit -m "Build SignalDesk incident response agent"
   git remote add origin https://github.com/<your-user>/signaldesk-agent.git
   git push -u origin main
   ```

2. Run `npm run deploy` and add the deployed URL here: **Live demo:** (add after deployment).
3. Share the repository URL with the assignment.
4. Include [`PROMPT_HISTORY.md`](./PROMPT_HISTORY.md) with the repository.
