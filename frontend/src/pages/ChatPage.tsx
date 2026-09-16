import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import TypingText from "../components/TypingText";
import { useLanguage } from "../hooks/useLanguage";
import { askFollowUp } from "../lib/advisoryService";
import { ChatHistory } from "../lib/chatHistory";
import type { ChatHistoryTurn, ChatMessage, ChatSession, Language } from "../types";

/** Coming from the result screen: start a brand-new chat about a diagnosis. */
interface NewChatState {
  label: string;
  crop: string;
  diseaseName: string;
}
/** Coming from the chat history list: reopen a previously saved chat. */
interface ResumeChatState {
  sessionId: string;
}
type ChatState = NewChatState | ResumeChatState;

function isResumeState(state: ChatState): state is ResumeChatState {
  return "sessionId" in state;
}

const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M15 5 8 12l7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const LanguageIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M4 12 20 4l-6 16-2.5-7L4 12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);
const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M3 4v4h4M12 8v4l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

let nextId = 1;

export default function ChatPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { language: globalLanguage, t } = useLanguage();

  const state = location.state as ChatState | null;

  // Resolve either a brand-new chat (from the result screen) or a resumed
  // one (from the chat history list) into a single session object, once,
  // at mount. Null means the route was opened directly / with bad state.
  const [session] = useState<ChatSession | null>(() => {
    if (!state) return null;
    if (isResumeState(state)) return ChatHistory.get(state.sessionId);
    return {
      id: ChatHistory.newId(),
      label: state.label,
      crop: state.crop,
      diseaseName: state.diseaseName,
      language: globalLanguage,
      messages: [],
      updatedAt: new Date().toISOString(),
    };
  });

  // The chat's language starts from the app-wide setting (or the saved
  // session's) but can be overridden just for this conversation without
  // changing it globally — matches the original screen's own popup-menu
  // language switch.
  const [language, setLanguage] = useState<Language>(session?.language ?? globalLanguage);
  const [messages, setMessages] = useState<ChatMessage[]>(session?.messages ?? []);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [latestAiId, setLatestAiId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  // Persist this conversation to local chat history whenever it changes,
  // so the farmer can find and reopen it later — see ChatHistoryPage. Only
  // once there's at least one message, so browsing to a diagnosis and
  // never asking anything doesn't clutter the history list.
  useEffect(() => {
    if (!session || messages.length === 0) return;
    ChatHistory.save({ ...session, language, messages, updatedAt: new Date().toISOString() });
  }, [session, language, messages]);

  if (!state || !session) {
    navigate(state ? "/chat-history" : "/app", { replace: true });
    return null;
  }

  async function sendQuestion(question: string) {
    if (!question.trim() || isSending || !session) return;

    // Everything said so far in this conversation, oldest first — sent
    // along so the backend/LLM answers with memory of earlier turns
    // instead of treating this question in isolation.
    const history: ChatHistoryTurn[] = messages.map((m) => ({
      role: m.isUser ? "user" : "assistant",
      content: m.text,
    }));

    const userMsg: ChatMessage = { id: String(nextId++), text: question, isUser: true };
    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const answer = await askFollowUp(session.label, question, language, history);
      const aiId = String(nextId++);
      setMessages((prev) => [...prev, { id: aiId, text: answer, isUser: false }]);
      setLatestAiId(aiId);
    } catch {
      const aiId = String(nextId++);
      setMessages((prev) => [...prev, { id: aiId, text: t("chat_needs_internet"), isUser: false }]);
      setLatestAiId(aiId);
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question) return;
    setInput("");
    sendQuestion(question);
  }

  const suggestions = [t("suggested_treat"), t("suggested_spread"), t("suggested_harvest")];

  return (
    <div className="mx-auto flex h-screen w-full max-w-3xl flex-col bg-cream md:border-x md:border-shamba-100 md:shadow-sm">
      {/* Custom header: back, title, chat history, language switch — matches the original chat screen's own app bar */}
      <header className="flex items-center gap-3 border-b border-shamba-100 bg-white px-3 py-3 md:px-5">
        <button onClick={() => navigate(-1)} className="rounded-full p-1.5 text-shamba-800 hover:bg-shamba-50" aria-label={t("back")}>
          <BackIcon />
        </button>
        <span className="flex-1 truncate font-display text-base font-semibold text-shamba-900">
          {session.crop} · {session.diseaseName}
        </span>
        <button
          onClick={() => navigate("/chat-history")}
          className="rounded-full p-1.5 text-shamba-800 hover:bg-shamba-50"
          aria-label={t("chat_history")}
        >
          <HistoryIcon />
        </button>
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen((v) => !v)}
            className="rounded-full p-1.5 text-shamba-800 hover:bg-shamba-50"
            aria-label={t("language")}
          >
            <LanguageIcon />
          </button>
          {langMenuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setLangMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-36 overflow-hidden rounded-xl border border-shamba-100 bg-white shadow-lg">
                {(["en", "sw"] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setLanguage(lang);
                      setLangMenuOpen(false);
                    }}
                    className={`block w-full px-4 py-2.5 text-left text-sm hover:bg-shamba-50 ${
                      language === lang ? "font-semibold text-shamba-700" : "text-shamba-900/80"
                    }`}
                  >
                    {lang === "en" ? "English" : "Kiswahili"}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 md:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-[15px] text-shamba-900/60">{t("ask_anything")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {suggestions.map((q) => (
                <button
                  key={q}
                  onClick={() => sendQuestion(q)}
                  className="rounded-full border border-shamba-300 px-3.5 py-1.5 text-sm text-shamba-700 hover:bg-shamba-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.isUser ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[15px] md:max-w-[70%] ${
                    msg.isUser ? "bg-shamba-600 text-white" : "bg-white text-shamba-900 shadow-sm"
                  }`}
                >
                  {msg.isUser ? (
                    msg.text
                  ) : msg.id === latestAiId ? (
                    <TypingText text={msg.text} />
                  ) : (
                    <span className="markdown-body">{msg.text}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {isSending && (
          <div className="mt-2 flex justify-start">
            <div className="flex gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-shamba-400 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-shamba-400 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-shamba-400" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-shamba-100 bg-white px-3 py-2.5 md:px-5 md:py-3.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("type_question")}
          className="h-11 flex-1 rounded-xl border border-shamba-200 px-3.5 text-[15px] outline-none focus:border-shamba-400"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-shamba-600 text-white disabled:opacity-40"
          aria-label="Send"
        >
          <SendIcon />
        </button>
      </form>
    </div>
  );
}
