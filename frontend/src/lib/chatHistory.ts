import type { ChatSession } from "../types";

const KEY = "cropguard:chat:sessions";
// Bound the store so a farmer's browser storage doesn't grow forever —
// oldest conversations fall off once this many are saved.
const MAX_SESSIONS = 50;

function safeGetAll(): ChatSession[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatSession[]) : [];
  } catch {
    // Private-browsing mode / storage disabled / corrupted data — degrade
    // to "no history" rather than crash.
    return [];
  }
}

function safeSetAll(sessions: ChatSession[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(sessions));
  } catch {
    // Ignore — same reasoning as safeGetAll. History just won't persist.
  }
}

/** Local (per-device, per-browser) store of past chat conversations. There's
 * no user login in this app, so "chat history" means everything saved on
 * this device, not tied to an account. */
export const ChatHistory = {
  /** All saved conversations, most recently updated first. */
  list(): ChatSession[] {
    return safeGetAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  get(id: string): ChatSession | null {
    return safeGetAll().find((s) => s.id === id) ?? null;
  },

  /** Insert or update a conversation (matched by id). */
  save(session: ChatSession): void {
    const sessions = safeGetAll();
    const idx = sessions.findIndex((s) => s.id === session.id);
    if (idx >= 0) sessions[idx] = session;
    else sessions.push(session);
    sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    safeSetAll(sessions.slice(0, MAX_SESSIONS));
  },

  remove(id: string): void {
    safeSetAll(safeGetAll().filter((s) => s.id !== id));
  },

  clear(): void {
    safeSetAll([]);
  },

  newId(): string {
    return typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  },
};
