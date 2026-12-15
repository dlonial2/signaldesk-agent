# AI coding prompt history

AI coding assistant: ChatGPT/Codex.

This log records the prompts and decisions used for the assignment. The project idea, SignalDesk, was selected by the assistant in response to the assignment; it was not supplied in the original assignment brief.

## 1. Assignment brief (user-provided)

> Optional Assignment: Please share GitHub repo URL for the project here. We plan to fast track candidates who complete an assignment to build a type of AI-powered application on Cloudflare. An AI-powered application should include an LLM (recommend using Llama 3.3 on Workers AI), or an external LLM of your choice; workflow / coordination (recommend using Workflows, Workers or Durable Objects); user input via chat or voice (recommend using Pages or Realtime); and memory or state. Find additional documentation here: https://developers.cloudflare.com/agents/. AI-assisted coding is encouraged, but you have to submit prompt history.

## 2. User's follow-up prompts

- “how to proceed”
- “y cant u do this fro me”
- “continue”

The user then authorized creating a public GitHub repository for the project and asked the assistant to continue.

## 3. Assistant's implementation direction

The assistant chose an incident-triage chat app named SignalDesk and translated the brief into this implementation plan:

- Use Llama 3.3 through Workers AI.
- Use a Cloudflare Agents SDK chat agent backed by a Durable Object.
- Provide a React chat interface with example incident prompts.
- Store chat and structured incident context as Durable Object state.
- Keep analysis bounded to text supplied by the user; do not connect to production systems or perform actions.
- Include local run and Cloudflare deployment instructions.

## 4. Build and deployment

- `npm install` completed, and `npm run build` succeeded.
- Wrangler's deployment dry run succeeded and found the AI, Durable Object, and static asset bindings.
- SignalDesk was deployed to a temporary Cloudflare preview account. The live page returned HTTP 200.
- The preview must be claimed within 60 minutes to keep it. Its claim link is private and is not stored in this repository.

## 5. Human review still required

Try an incident scenario in the deployed chat and confirm the model response and persisted case state. Claim the temporary Cloudflare account with the private claim link before it expires.
