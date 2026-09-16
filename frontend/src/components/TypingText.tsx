import { useEffect, useState } from "react";
import MarkdownText from "./MarkdownText";

const CHARS_PER_TICK = 3;
const TICK_MS = 12;

/** Reveals text progressively, like a typewriter — used for AI-generated
 * responses so they feel like they're being composed live, matching the
 * standard look of modern AI chat interfaces. Renders through
 * MarkdownText so partial markdown doesn't flash unstyled. */
export default function TypingText({ text, className }: { text: string; className?: string }) {
  const [visibleChars, setVisibleChars] = useState(0);

  useEffect(() => {
    setVisibleChars(0);
    if (!text) return;
    const timer = setInterval(() => {
      setVisibleChars((prev) => {
        const next = prev + CHARS_PER_TICK;
        if (next >= text.length) {
          clearInterval(timer);
          return text.length;
        }
        return next;
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [text]);

  return <MarkdownText text={text.slice(0, visibleChars)} className={className} />;
}
