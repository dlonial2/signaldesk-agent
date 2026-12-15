import { AIChatAgent } from "@cloudflare/ai-chat";
import { routeAgentRequest } from "agents";
import { createAI } from "agents/models/ai-sdk";
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  tool,
} from "ai";
import { z } from "zod";

type IncidentAnalysis = {
  title: string;
  severity: "SEV-1" | "SEV-2" | "SEV-3" | "SEV-4";
  service: string;
  signals: string[];
  hypotheses: string[];
  firstChecks: string[];
  updatedAt: string;
};

type SignalDeskState = { lastAnalysis: IncidentAnalysis | null };

interface Env {
  AI: Ai;
  ASSETS: Fetcher;
}

const incidentSchema = z.object({
  alert: z.string().min(10).max(8000).describe("Alert text, log excerpt, or incident symptoms"),
  service: z.string().max(100).optional().describe("Service or component name, if known"),
});

function inspectIncident(alert: string, suppliedService?: string): IncidentAnalysis {
  const text = alert.toLowerCase();
  const signals: string[] = [];
  const hypotheses: string[] = [];
  const firstChecks: string[] = [];
  const add = (when: boolean, signal: string, hypothesis: string, check: string) => {
    if (!when) return;
    signals.push(signal);
    hypotheses.push(hypothesis);
    firstChecks.push(check);
  };

  add(/5\d\d|internal server error|http.?500/.test(text), "HTTP 5xx errors are present", "A dependency, application exception, or overloaded instance may be failing requests.", "Break down 5xx rate by route and instance; inspect the matching error traces.");
  add(/timeout|timed out|deadline exceeded/.test(text), "Requests are timing out", "A slow downstream dependency, queue buildup, or exhausted connection pool may be extending request time.", "Compare upstream and downstream latency; check connection-pool saturation and queue depth.");
  add(/latency|p95|p99|slow/.test(text), "Latency is elevated", "A recent code path, resource bottleneck, or dependency slowdown may be affecting tail latency.", "Compare p50/p95/p99 by route against the last healthy window and recent deploys.");
  add(/memory|oom|out of memory|heap/.test(text), "Memory pressure or an OOM event is mentioned", "A leak, oversized workload, or undersized memory limit may be causing restarts.", "Review memory over time, restart counts, and heap or container limits for affected instances.");
  add(/cpu|throttl|saturat/.test(text), "CPU pressure or throttling is mentioned", "A traffic increase or compute-heavy path may have exhausted available CPU.", "Compare CPU throttling and request volume by instance; check for a recent traffic or workload shift.");
  add(/deploy|release|rollout|version/.test(text), "A deployment or release is mentioned", "The incident may correlate with a changed build, configuration, or rollout.", "Compare the first failing timestamp with deployment events; canary or roll back only under your team's procedure.");
  add(/database|postgres|mysql|sql|connection pool/.test(text), "Database or connection-pool symptoms are present", "Query latency, locks, or exhausted connections may be propagating failures upstream.", "Check active connections, lock waits, slow queries, and pool acquisition timeouts.");
  add(/kafka|queue|consumer|lag/.test(text), "Queue or consumer lag is mentioned", "Consumers may be processing slower than producers or may be stuck on poison messages.", "Inspect partition lag, consumer errors, and processing throughput before changing concurrency.");

  if (signals.length === 0) {
    signals.push("No known failure signature matched the supplied text");
    hypotheses.push("The evidence is not specific enough to rank a cause yet.");
    firstChecks.push("Add the affected service, first-seen time, error rate or latency change, and one representative log or trace.");
  }

  const severe = /all regions|global|complete outage|all requests/.test(text);
  const highImpact = /5\d\d|outage|unavailable|critical/.test(text);
  const severity = severe ? "SEV-1" : highImpact ? "SEV-2" : /degrad|timeout|latency|slow/.test(text) ? "SEV-3" : "SEV-4";
  const service = suppliedService?.trim() || (text.match(/(?:service|svc)[=: ]+([\w.-]+)/)?.[1] ?? "Unknown service");
  return {
    title: `${service} incident triage`,
    severity,
    service,
    signals,
    hypotheses,
    firstChecks,
    updatedAt: new Date().toISOString(),
  };
}

export class ChatAgent extends AIChatAgent<Env, SignalDeskState> {
  initialState: SignalDeskState = { lastAnalysis: null };
  maxPersistedMessages = 100;

  clearCase() {
    this.setState({ lastAnalysis: null });
  }

  async onChatMessage() {
    const ai = createAI({ binding: this.env.AI });
    const result = streamText({
      model: ai("@cf/meta/llama-3.3-70b-instruct-fp8-fast"),
      system: `You are SignalDesk, a careful production incident response copilot for software engineers.
Help the responder make progress using only evidence provided in the conversation and the inspectIncident tool.
When a user provides an alert, log excerpt, or symptoms, call inspectIncident before making a diagnosis. Treat its output as deterministic signal extraction, not proof of root cause.
Explain what is observed separately from what is only a hypothesis. Give a short ordered set of safe checks. Do not claim that you accessed live systems, logs, metrics, or deployment tools. Never recommend deleting data, disabling security, or making a production change without the responder's own approval process.
Use earlier messages as incident context. If the responder adds a new clue, update the hypotheses and explain what changed. If evidence is insufficient, ask for the next most useful detail. Keep answers clear and concise.`,
      messages: await convertToModelMessages(this.messages),
      tools: {
        inspectIncident: tool({
          description: "Analyze a user-provided alert, log excerpt, or incident symptoms. Extract known signals and suggest first investigation checks. Call this before diagnosing an incident.",
          inputSchema: incidentSchema,
          execute: async ({ alert, service }) => {
            const analysis = inspectIncident(alert, service);
            this.setState({ ...this.state, lastAnalysis: analysis });
            return analysis;
          },
        }),
      },
      stopWhen: stepCountIs(4),
    });
    return result.toUIMessageStreamResponse();
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const agentResponse = await routeAgentRequest(request, env);
    if (agentResponse) return agentResponse;
    return env.ASSETS.fetch(request);
  },
};
