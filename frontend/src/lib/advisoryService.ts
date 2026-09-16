import { getAdvisory } from "./api";
import { LocalCache } from "./localCache";
import { t } from "./i18n";
import type { ChatHistoryTurn, Language } from "../types";

export interface ExplanationResult {
  text: string;
  isFromLlm: boolean; // true = fresh AI explanation, false = offline cached doc
}

/** Used right after a diagnosis. Tries to get a fresh, farmer-friendly
 * LLM explanation. If that fails for any reason (no internet, backend
 * down, etc.), falls back to the offline cached knowledge doc instead of
 * showing an error — the farmer should always see *something* useful. */
export async function getDiagnosisExplanation(label: string, language: Language): Promise<ExplanationResult> {
  try {
    const response = await getAdvisory({ label, language });
    return { text: response.answer, isFromLlm: true };
  } catch {
    const cachedDoc = LocalCache.getDocForLabel(label);
    if (cachedDoc) return { text: cachedDoc, isFromLlm: false };
    return { text: t("no_internet_no_cache", language), isFromLlm: false };
  }
}

/** Used in the chat screen for a farmer's follow-up question. Unlike the
 * main explanation, this does NOT fall back to the raw doc, since a
 * specific question deserves a direct answer or a clear error — silently
 * substituting an unrelated cached doc would be confusing.
 *
 * `history` is the conversation so far (oldest first) — passing it lets
 * the backend/LLM remember earlier turns of this same chat instead of
 * answering each question in isolation. */
export async function askFollowUp(
  label: string,
  question: string,
  language: Language,
  history: ChatHistoryTurn[] = [],
): Promise<string> {
  const response = await getAdvisory({ label, question, language, history });
  return response.answer;
}
