/** Strips markdown formatting symbols (**, #, bullet dashes, etc.) from
 * text before it's used somewhere plain text is required (TTS, share).
 *
 * 1. The LLM is instructed not to produce markdown, but instructions
 *    aren't always followed perfectly — this is a safety net.
 * 2. The offline cached knowledge docs (used when there's no internet)
 *    ARE real markdown, written to be read as documents — this cleans
 *    them up too so the offline experience matches the online one.
 */
export function cleanMarkdown(text: string): string {
  let cleaned = text;

  // Remove heading markers ("## Cause" -> "Cause")
  cleaned = cleaned.replace(/^#{1,6}\s*/gm, "");

  // Remove bold/italic markers, keeping the text inside them
  cleaned = cleaned.replace(/\*\*(.+?)\*\*/g, "$1");
  cleaned = cleaned.replace(/\*(.+?)\*/g, "$1");

  // Remove leading bullet markers ("- text" or "* text" -> "text")
  cleaned = cleaned.replace(/^[-*]\s+/gm, "");

  // Remove leading numbered-list markers ("1. text" -> "text")
  cleaned = cleaned.replace(/^\d+\.\s+/gm, "");

  // Collapse 3+ blank lines down to a max of one blank line
  cleaned = cleaned.replace(/\n{3,}/g, "\n\n");

  return cleaned.trim();
}
