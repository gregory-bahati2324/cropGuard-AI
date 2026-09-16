export type Language = "en" | "sw";

/** Matches backend PredictionOut. */
export interface Prediction {
  label: string; // e.g. "Maize-streak-virus-leaf"
  crop: string; // e.g. "Maize"
  confidence: number; // 0..1
}

/** Matches backend KnowledgeVersionOut. */
export interface KnowledgeVersion {
  version: number;
  updated_at: string;
}

/** Matches backend KnowledgeDocsOut. */
export interface KnowledgeDocsResponse {
  version: number;
  updated_at: string;
  docs: Record<string, string>;
}

/** Matches backend AdvisoryResponse. */
export interface AdvisoryResponse {
  label: string;
  crop: string;
  question: string;
  answer: string;
  model_used: string;
  language: Language;
}

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
}

/** One prior turn sent to POST /advisory-chat so the backend/LLM has
 * memory of what's already been said earlier in this same chat. */
export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

/** A saved chat conversation, persisted locally (see lib/chatHistory.ts)
 * so a farmer can find and resume it later from the chat history list. */
export interface ChatSession {
  id: string;
  label: string;
  crop: string;
  diseaseName: string;
  language: Language;
  messages: ChatMessage[];
  updatedAt: string; // ISO timestamp, used for sorting
}
