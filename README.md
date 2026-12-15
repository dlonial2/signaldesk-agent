# SignalDesk

SignalDesk is an AI incident-response copilot for software teams. A responder pastes an alert, log excerpt, or symptom into chat. The assistant extracts recognizable signals, suggests investigation checks, and carries the case context across follow-up questions.

## Cloudflare components

- **LLM:** Llama 3.3 70B through Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
- **Coordination:** Cloudflare Agents SDK `AIChatAgent` uses a bounded tool loop. The `inspectIncident` tool extracts incident indicators before the model discusses possible causes.
- **User input:** React chat interface with messages streamed over the Agent SDK connection.
- **Memory and state:** the Durable Object stores chat messages in SQLite and synchronizes the latest structured case file as Agent state.
- **Hosting:** a Cloudflare Worker serves the built single-page app and routes `/agents/*` requests to the Durable Object.

SignalDesk only analyzes text submitted by the user. It does not connect to monitoring systems or make production changes. Extracted indicators are observations; suggested causes are hypotheses.

## Run locally

Requires Node.js 18+ and a Cloudflare account with Workers AI enabled.

```sh
npm ci
npm run build
npm run dev
```

Wrangler will prompt you to authenticate if needed. To deploy to your Cloudflare account:

```sh
npm run deploy
```

## Example

Try: “We saw a spike in 502s and p95 latency after the payments-api v2.8.1 rollout. What should I check first?”

The tool extracts the 5xx, latency, and deployment signals. The assistant uses those observations and chat history to suggest checks while labeling possible causes as hypotheses.

## Project links

- **GitHub repository:** https://github.com/dlonial2/signaldesk-agent
- **Temporary live preview:** https://signaldesk-agent.ablaze-furniture-b7e.workers.dev
- **AI prompt history:** [PROMPT_HISTORY.md](./PROMPT_HISTORY.md)

The preview is deployed to a temporary Cloudflare account. Use the private claim link provided with this submission within 60 minutes to keep the deployment; do not publish that claim link in this repository.
