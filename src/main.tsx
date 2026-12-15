import React from "react";
import { createRoot } from "react-dom/client";
import { useAgent } from "agents/react";
import { useAgentChat } from "@cloudflare/ai-chat/react";
import type { ChatAgent } from "./server";
import "./style.css";

type IncidentAnalysis = {
  title: string;
  severity: string;
  service: string;
  signals: string[];
  hypotheses: string[];
  firstChecks: string[];
  updatedAt: string;
};

type AgentState = { lastAnalysis: IncidentAnalysis | null };

const suggestions = [
  "We saw a spike in 502s and p95 latency after the payments-api v2.8.1 rollout. What should I check first?",
  "Our worker containers are restarting with OOMKilled and memory climbed steadily for 20 minutes.",
  "Kafka consumer lag is growing, but producer traffic is flat. Help me narrow down the likely causes.",
];

function App() {
  const agent = useAgent<ChatAgent, AgentState>({ agent: "ChatAgent", name: "signaldesk-demo" });
  const { messages, sendMessage, clearHistory, status } = useAgentChat({ agent });
  const [draft, setDraft] = React.useState("");
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const analysis = agent.state?.lastAnalysis;

  React.useEffect(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  function submit(text = draft) {
    const trimmed = text.trim();
    if (!trimmed || status !== "ready") return;
    sendMessage({ text: trimmed });
    setDraft("");
  }

  function startNewSession() {
    clearHistory();
    void agent.stub.clearCase();
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="SignalDesk home">
          <span className="brand-mark"><PulseIcon /></span>
          <span>signal<span className="brand-light">desk</span></span>
        </a>
        <div className="top-meta"><span className="live-dot" /> INCIDENT COPILOT <span className="meta-divider">/</span> DEMO WORKSPACE</div>
        <button className="clear-button" onClick={startNewSession} title="Clear this demo conversation">New session <span>↗</span></button>
      </header>

      <div className="workspace">
        <section className="main-column">
          <div className="eyebrow"><span className="eyebrow-line" /> PRODUCTION RESPONSE, WITH CONTEXT</div>
          <h1>Make the first<br /><em>five minutes</em> count.</h1>
          <p className="intro">Drop in an alert, error, or symptom. SignalDesk organizes the evidence, ranks possible causes, and gives you a calm place to start.</p>

          {messages.length === 0 ? (
            <div className="welcome-card">
              <div className="welcome-head"><span className="spark-icon">✳</span><div><strong>Start with what you know.</strong><span>No perfect incident report needed.</span></div></div>
              <div className="suggestions-label">TRY A SCENARIO</div>
              <div className="suggestion-list">
                {suggestions.map((suggestion, i) => <button key={i} className="suggestion" onClick={() => submit(suggestion)}><span className="suggestion-index">0{i + 1}</span><span>{suggestion}</span><span className="suggestion-arrow">↗</span></button>)}
              </div>
            </div>
          ) : (
            <div className="conversation" aria-live="polite">
              {messages.map((message) => (
                <article className={`message ${message.role === "user" ? "message-user" : "message-assistant"}`} key={message.id}>
                  <div className="message-label">{message.role === "user" ? <><span className="user-dot" /> YOU</> : <><span className="mini-mark"><PulseIcon /></span> SIGNALDESK</>}</div>
                  <div className="message-body">{message.parts.map((part, index) => part.type === "text" ? <p key={index}>{part.text}</p> : part.type.startsWith("tool-") ? <div key={index} className="tool-status"><span className="tool-check">✓</span> Examining incident signals</div> : null)}</div>
                </article>
              ))}
              {status === "streaming" && <div className="typing"><span /><span /><span /> Reviewing incident context</div>}
              <div ref={bottomRef} />
            </div>
          )}

          <form className="composer" onSubmit={(event) => { event.preventDefault(); submit(); }}>
            <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(); } }} placeholder="Paste an alert, log line, or describe what changed…" rows={2} aria-label="Incident details" />
            <div className="composer-footer"><span><kbd>↵</kbd> to send <span className="footer-sep">·</span> <kbd>⇧ ↵</kbd> for a new line</span><button type="submit" disabled={!draft.trim() || status !== "ready"} aria-label="Send message"><ArrowIcon /></button></div>
          </form>
          <div className="privacy-note"><LockIcon /> Your incident context stays in this demo session. SignalDesk does not connect to live systems.</div>
        </section>

        <aside className="side-column">
          <div className="side-title"><span>LIVE CASE FILE</span><span className="case-status">{analysis ? "UPDATED" : "AWAITING INPUT"}</span></div>
          {analysis ? <div className="case-card">
            <div className="case-top"><div className="severity-tag">{analysis.severity}</div><span className="case-time">{new Date(analysis.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span></div>
            <h2>{analysis.service}</h2><p className="case-subtitle">{analysis.title}</p>
            <div className="case-section"><div className="section-label">OBSERVED SIGNALS</div>{analysis.signals.map((item, index) => <div className="case-item" key={index}><span className="signal-bullet" />{item}</div>)}</div>
            <div className="case-section"><div className="section-label">FIRST CHECKS</div>{analysis.firstChecks.slice(0, 3).map((item, index) => <div className="check-item" key={index}><span>{String(index + 1).padStart(2, "0")}</span>{item}</div>)}</div>
            <div className="case-foot"><span className="status-ring" /> Evidence-led triage <span className="case-foot-right">Not a root-cause claim</span></div>
          </div> : <div className="empty-case"><div className="empty-icon"><SignalIcon /></div><strong>Your case file is ready.</strong><p>Once you share an alert or symptom, the agent will extract signals and keep the latest investigation summary here.</p><div className="empty-rule" /><div className="empty-row"><span>01</span> Parse alert signals</div><div className="empty-row"><span>02</span> Rank investigation paths</div><div className="empty-row"><span>03</span> Carry context across turns</div></div>}
          <div className="architecture"><div className="architecture-label">UNDER THE HOOD</div><div className="architecture-row"><span className="arch-icon arch-ai">✳</span><div><strong>Llama 3.3 · Workers AI</strong><span>Model reasoning</span></div><span className="arch-check">✓</span></div><div className="architecture-row"><span className="arch-icon arch-do">◈</span><div><strong>Durable Objects</strong><span>Persistent chat memory</span></div><span className="arch-check">✓</span></div><div className="architecture-row"><span className="arch-icon arch-flow">⌁</span><div><strong>Agent tool loop</strong><span>Inspect → reason → respond</span></div><span className="arch-check">✓</span></div></div>
        </aside>
      </div>

      <footer className="page-footer"><span>BUILT FOR THE MOMENT AN ALERT FIRES</span><span>CLOUDFLARE WORKERS · DURABLE OBJECTS · WORKERS AI</span></footer>
    </main>
  );
}

function PulseIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h4l2.4-7L13 19l2.7-7H22" /></svg>; }
function ArrowIcon() { return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M10 4l6 6-6 6" /></svg>; }
function LockIcon() { return <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>; }
function SignalIcon() { return <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 14h5l3-8 5 16 3-8h6" /></svg>; }

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
