import { useEffect, useRef, useState } from "react";

const WELCOME_MESSAGE = "Hi! I’m BusFinder AI. Tell me where you’re starting and where you want to go, or ask me about a bus route, stop, or scheduled departure.";
const SUGGESTIONS = [
  "Tambaram to Guindy",
  "Which buses serve T. Nagar?",
  "Are there night buses?",
];

export default function ChatWidget({ apiBase }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [open, messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function sendMessage(rawText) {
    const message = String(rawText || "").trim();
    if (!message || loading) return;
    if (message.length > 1000) {
      setError("Please keep each message under 1,000 characters.");
      return;
    }

    setError("");
    setDraft("");
    const history = messages.slice(-10).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: "user", content: message }]);
    setLoading(true);

    try {
      const response = await fetch(`${apiBase}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `Chat request failed (${response.status}).`);
      }
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply || "I couldn’t prepare a response. Please try again." },
      ].slice(-24));
    } catch (requestError) {
      const messageText = requestError?.message || "The chatbot could not connect to the server.";
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: `I couldn’t complete that request. ${messageText} Check that the backend is running and the Gemini API key is configured.`,
        },
      ].slice(-24));
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage(draft);
  }

  function resetConversation() {
    setMessages([{ role: "assistant", content: WELCOME_MESSAGE }]);
    setDraft("");
    setError("");
  }

  return (
    <>
      {open && (
        <section className="chat-panel" aria-label="BusFinder AI travel assistant">
          <header className="chat-panel-header">
            <div className="chat-avatar" aria-hidden="true">B</div>
            <div className="chat-panel-title">
              <strong>BusFinder AI</strong>
              <span><i className="chat-status-dot" /> Chennai travel assistant</span>
            </div>
            <button type="button" className="chat-header-action" onClick={resetConversation} aria-label="Start a new conversation" title="New conversation">↻</button>
            <button type="button" className="chat-header-action" onClick={() => setOpen(false)} aria-label="Close chat" title="Close chat">×</button>
          </header>

          <div className="chat-messages" aria-live="polite" aria-relevant="additions text">
            {messages.map((item, index) => (
              <div className={`chat-message-row ${item.role === "user" ? "is-user" : "is-assistant"}`} key={`${index}-${item.role}`}>
                {item.role === "assistant" && <span className="chat-message-avatar" aria-hidden="true">B</span>}
                <div className="chat-message-bubble">{item.content}</div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="chat-suggestions">
                <span>Try asking</span>
                {SUGGESTIONS.map((suggestion) => (
                  <button type="button" key={suggestion} onClick={() => sendMessage(suggestion)}>{suggestion}<span aria-hidden="true">↗</span></button>
                ))}
              </div>
            )}

            {loading && (
              <div className="chat-message-row is-assistant">
                <span className="chat-message-avatar" aria-hidden="true">B</span>
                <div className="chat-message-bubble chat-typing"><span /><span /><span /><em>Checking the bus information…</em></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {error && <p className="chat-input-error" role="alert">{error}</p>}
          <form className="chat-composer" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => { setDraft(event.target.value); if (error) setError(""); }}
              maxLength={1000}
              placeholder="Ask about a bus journey…"
              aria-label="Message BusFinder AI"
              autoComplete="off"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !draft.trim()} aria-label="Send message" title="Send message">➤</button>
          </form>
          <p className="chat-disclaimer">Scheduled data only · Not live bus tracking</p>
        </section>
      )}

      <button
        type="button"
        className={`chat-launcher ${open ? "is-open" : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close BusFinder AI chat" : "Open BusFinder AI chat"}
        aria-expanded={open}
      >
        <span className="chat-launcher-icon" aria-hidden="true">{open ? "×" : "✦"}</span>
        <span>{open ? "Close chat" : "Ask BusFinder AI"}</span>
      </button>
    </>
  );
}
