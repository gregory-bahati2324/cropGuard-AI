import { useState } from "react";

const LeafFallbackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-shamba-300" aria-hidden="true">
    <path
      d="M12 3c4.5 0 8 3.5 8 8 0 5-4 9-8 9s-8-4-8-9c0-4.5 3.5-8 8-8Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path d="M12 5v13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default function SampleThumb({
  src,
  label,
  tone,
}: {
  src: string;
  label: string;
  tone: "healthy" | "diseased";
}) {
  const [failed, setFailed] = useState(false);
  const borderColor = tone === "healthy" ? "border-shamba-400" : "border-clay-400";
  const textColor = tone === "healthy" ? "text-shamba-600" : "text-clay-600";

  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`h-16 w-16 overflow-hidden rounded-xl border-2 ${borderColor} bg-shamba-50 md:h-20 md:w-20`}>
        {failed ? (
          <div className="flex h-full w-full items-center justify-center">
            <LeafFallbackIcon />
          </div>
        ) : (
          <img
            src={src}
            alt={label}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <span className={`text-[10px] font-medium ${textColor}`}>{label}</span>
    </div>
  );
}
