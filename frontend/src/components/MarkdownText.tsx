import type { ReactNode } from "react";

/**
 * Renders the small markdown subset the backend actually produces:
 * paragraphs, **bold**, and "- " bullet lists. Deliberately not a full
 * markdown parser/dependency — matches the original app's flutter_markdown
 * usage, which was also only ever fed this same subset.
 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*.+?\*\*)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <span key={`${keyPrefix}-${i}`}>{part}</span>;
  });
}

export default function MarkdownText({ text, className }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n{2,}/);

  return (
    <div className={`markdown-body ${className ?? ""}`}>
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n").filter((l) => l.trim().length > 0);
        const isList = lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l.trim()));

        if (isList) {
          return (
            <ul key={blockIndex}>
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.trim().replace(/^[-*]\s+/, ""), `${blockIndex}-${i}`)}</li>
              ))}
            </ul>
          );
        }

        return <p key={blockIndex}>{renderInline(block.trim(), `${blockIndex}`)}</p>;
      })}
    </div>
  );
}
