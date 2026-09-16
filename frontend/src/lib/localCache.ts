import type { Language } from "../types";

const KEYS = {
  language: "cropguard:language",
  knowledgeVersion: "cropguard:knowledge:version",
  knowledgeUpdatedAt: "cropguard:knowledge:updated_at",
  knowledgeDocs: "cropguard:knowledge:docs",
} as const;

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    // Private-browsing mode / storage disabled — degrade to "nothing cached"
    // rather than crash.
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore — same reasoning as safeGet.
  }
}

export const LocalCache = {
  // --- Language preference ---
  getLanguage(): Language {
    return (safeGet(KEYS.language) as Language | null) ?? "en";
  },
  setLanguage(language: Language): void {
    safeSet(KEYS.language, language);
  },

  // --- Knowledge doc cache ---
  getCachedVersion(): number {
    const raw = safeGet(KEYS.knowledgeVersion);
    return raw ? Number(raw) : 0;
  },
  getCachedUpdatedAt(): string | null {
    return safeGet(KEYS.knowledgeUpdatedAt);
  },
  saveKnowledge(version: number, updatedAt: string, docs: Record<string, string>): void {
    safeSet(KEYS.knowledgeVersion, String(version));
    safeSet(KEYS.knowledgeUpdatedAt, updatedAt);
    safeSet(KEYS.knowledgeDocs, JSON.stringify(docs));
  },
  getDocs(): Record<string, string> {
    const raw = safeGet(KEYS.knowledgeDocs);
    if (!raw) return {};
    try {
      return JSON.parse(raw) as Record<string, string>;
    } catch {
      return {};
    }
  },
  getDocForLabel(label: string): string | null {
    return this.getDocs()[label] ?? null;
  },
  get hasAnyCachedData(): boolean {
    return Object.keys(this.getDocs()).length > 0;
  },
};
