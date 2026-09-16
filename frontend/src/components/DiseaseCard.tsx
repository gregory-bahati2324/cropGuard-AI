import type { Prediction } from "../types";
import { friendlyName, isHealthy } from "../lib/prediction";
import { useLanguage } from "../hooks/useLanguage";

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-shamba-600" aria-hidden="true">
    <path d="M4 12.5 9.5 18 20 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const WarningIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-clay-600" aria-hidden="true">
    <path
      d="M12 4 2 20h20L12 4Z M12 10v4 M12 17.2v.1"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Reusable card showing a prediction's crop, label, and confidence. */
export default function DiseaseCard({ prediction }: { prediction: Prediction }) {
  const { t } = useLanguage();
  const healthy = isHealthy(prediction);

  return (
    <div className={`rounded-2xl border p-5 ${healthy ? "border-shamba-200 bg-shamba-50" : "border-clay-200 bg-clay-50"}`}>
      <div className="flex items-center gap-2">
        {healthy ? <CheckIcon /> : <WarningIcon />}
        <span className="text-sm text-shamba-700/70">{prediction.crop}</span>
      </div>
      <p className="mt-1 font-display text-2xl font-semibold text-shamba-900">{friendlyName(prediction)}</p>
      <p className="mt-2 text-sm text-shamba-700/70">
        {healthy ? t("healthy_plant_message") : t("confidence_message").replace("{pct}", String(Math.round(prediction.confidence * 100)))}
      </p>
    </div>
  );
}
