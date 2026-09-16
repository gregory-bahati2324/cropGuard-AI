import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { useLanguage } from "../hooks/useLanguage";
import { ChatHistory } from "../lib/chatHistory";
import type { ChatSession } from "../types";

const ChatBubbleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8 text-shamba-300" aria-hidden="true">
    <path
      d="M4 5.5h16v10.5H9.5L5 20v-4H4V5.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);
const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5" aria-hidden="true">
    <path
      d="M5 7h14M9 7V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7m-8 0 .7 11.2a1.5 1.5 0 0 0 1.5 1.4h5.6a1.5 1.5 0 0 0 1.5-1.4L17 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-shamba-300" aria-hidden="true">
    <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function lastMessagePreview(session: ChatSession): string {
  const last = session.messages[session.messages.length - 1];
  return last ? last.text.replace(/\s+/g, " ").trim() : "";
}

function formatUpdatedAt(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function ChatHistoryPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<ChatSession[]>(() => ChatHistory.list());

  function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    if (!window.confirm(t("delete_chat_confirm"))) return;
    ChatHistory.remove(id);
    setSessions(ChatHistory.list());
  }

  return (
    <div className="min-h-screen bg-cream">
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-6 md:px-8">
        <h1 className="mb-4 font-display text-xl font-semibold text-shamba-900">{t("chat_history")}</h1>

        {sessions.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-shamba-200 px-6 py-14 text-center">
            <ChatBubbleIcon />
            <p className="font-medium text-shamba-900">{t("no_chat_history")}</p>
            <p className="max-w-xs text-sm text-shamba-900/60">{t("no_chat_history_hint")}</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex items-center gap-1 rounded-2xl border border-shamba-100 bg-white pr-2 shadow-sm hover:bg-shamba-50"
              >
                <button
                  onClick={() => navigate("/chat", { state: { sessionId: session.id } })}
                  aria-label={t("resume_chat")}
                  className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate font-display text-[15px] font-semibold text-shamba-900">
                        {session.crop} · {session.diseaseName}
                      </span>
                      <span className="shrink-0 text-xs text-shamba-900/40">{formatUpdatedAt(session.updatedAt)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-sm text-shamba-900/60">{lastMessagePreview(session)}</p>
                  </div>
                  <ChevronIcon />
                </button>
                <button
                  onClick={(e) => handleDelete(e, session.id)}
                  aria-label={t("delete_chat")}
                  className="shrink-0 rounded-full p-1.5 text-shamba-300 hover:bg-shamba-100 hover:text-shamba-600"
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
