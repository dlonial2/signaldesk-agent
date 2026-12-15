# Prompt history

ChatGPT/Codex was the AI coding assistant used for this assignment. The original assignment and implementation prompts are recorded below.

## Prompt 1 — assignment brief

> Optional Assignment: Please share GitHub repo URL for the project here. We plan to fast track candidates who complete an assignment to build a type of AI-powered application on Cloudflare. An AI-powered application should include an LLM (recommend using Llama 3.3 on Workers AI), or an external LLM of your choice; workflow / coordination (recommend using Workflows, Workers or Durable Objects); user input via chat or voice (recommend using Pages or Realtime); and memory or state. Find additional documentation here: https://developers.cloudflare.com/agents/. AI-assisted coding is encouraged, but you have to submit prompt history.

## Prompt 2 — project direction and implementation

> Turn this assignment into a concrete Cloudflare Agents project in the current workspace. Inspect the workspace and current Cloudflare Agents docs first. Build an incident-triage chat app called SignalDesk for software teams. Include Llama 3.3 on Workers AI, a Durable Object chat agent with a bounded multi-step tool loop, user chat input, and persistent chat/case state. Make the app clear that it only analyzes user-provided text and does not access live production systems. Include the prompts used in a prompt-history file. Build the frontend, server, Cloudflare config, and a README with local run/deploy instructions.

## Prompt 3 — visual and interaction design

> Give SignalDesk a polished, responsive incident-response interface: dark operations-room palette, concise intro, clickable example incidents, streaming chat, a live case-file panel for extracted signals and first checks, status indicators, and a clear note that the app is not connected to live systems. Keep the layout useful on mobile.

## Human review before submission

Review the generated code and run it with a Cloudflare account. Verify the chat, tool call, persisted messages, and case state in a deployed environment. Then replace the placeholder in the README with the GitHub repository URL and live demo URL.
