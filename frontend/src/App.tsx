import { FormEvent, useMemo, useState } from "react";
import "./App.css";

type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
};

const formatTime = (value: number) =>
  new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit"
  }).format(value);

const DEFAULT_BACKEND = "http://localhost:8000";
const ROLE_LABEL: Record<Message["role"], string> = {
  user: "You",
  assistant: "Assistant",
  system: "System"
};

function App() {
  const [backendUrl, setBackendUrl] = useState(DEFAULT_BACKEND);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => Boolean(input.trim()) && Boolean(backendUrl.trim()) && !isLoading,
    [input, backendUrl, isLoading]
  );

  const pushMessage = (message: Message) => {
    setMessages((prev) => [...prev, message]);
  };

  const callBackend = async (prompt: string) => {
    const url = backendUrl.replace(/\/$/, "");
    const response = await fetch(`${url}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt })
    });

    if (!response.ok) {
      throw new Error(`Request failed (${response.status})`);
    }

    const data: { response?: string } = await response.json();
    if (!data.response) {
      throw new Error("Missing `response` in payload.");
    }

    return data.response;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt) return;

    const timestamp = Date.now();
    pushMessage({ id: crypto.randomUUID(), role: "user", content: prompt, timestamp });
    setInput("");
    setError(null);

    try {
      setIsLoading(true);
      const reply = await callBackend(prompt);
      pushMessage({
        id: crypto.randomUUID(),
        role: "assistant",
        content: reply,
        timestamp: Date.now()
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      pushMessage({
        id: crypto.randomUUID(),
        role: "system",
        content: `Something went wrong: ${message}`,
        timestamp: Date.now()
      });
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="shell">
        <header className="hero">
          <div className="hero__copy">
            <p className="eyebrow">LLM Chat Assistant</p>
            <h1>Conversational UI for your FastAPI backend</h1>
            <p className="muted">
              Drop in your base URL, send a prompt, and watch the assistant respond instantly.
            </p>
          </div>
          <div className="hero__panel card">
            <label htmlFor="backend" className="panel__label">
              Backend URL
            </label>
            <input
              id="backend"
              type="url"
              value={backendUrl}
              onChange={(event) => setBackendUrl(event.target.value)}
              placeholder="http://localhost:8000"
              required
            />
          </div>
        </header>

        <section className="grid">
          <section className="card history" aria-live="polite">
            <header className="section-header">
              <div>
                <p className="eyebrow">Conversation</p>
                <h2>Live transcript</h2>
              </div>
              <span className="badge">{messages.length} message(s)</span>
            </header>
            {messages.length === 0 ? (
              <div className="empty">
                <p>No messages yet</p>
                <p className="muted">Send a prompt to see the conversation here.</p>
              </div>
            ) : (
              <ul className="bubbles">
                {messages.map((message) => (
                  <li key={message.id} className={`bubble bubble--${message.role}`}>
                    <div className="bubble__avatar" aria-hidden="true">
                      {ROLE_LABEL[message.role][0]}
                    </div>
                    <div className="bubble__body">
                      <div className="bubble__meta">
                        <strong>{ROLE_LABEL[message.role]}</strong>
                        <time>{formatTime(message.timestamp)}</time>
                      </div>
                      <p>{message.content}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <form className="card composer" onSubmit={handleSubmit}>
            <header className="section-header">
              <div>
                <p className="eyebrow">Prompt</p>
                <h2>Send a message</h2>
              </div>
            </header>
            <label htmlFor="prompt" className="visually-hidden">
              Message
            </label>
            <textarea
              id="prompt"
              name="prompt"
              placeholder="Ask me anything..."
              rows={5}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={isLoading}
            />
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="actions">
              <small className="muted">
                {isLoading ? "Waiting for response..." : "Responses are generated via /chat"}
              </small>
              <button type="submit" disabled={!canSubmit}>
                {isLoading ? "Sending..." : "Send"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

export default App;
