import { useLanguage } from "../hooks/useLanguage";

export default function AboutDialog({ onClose }: { onClose: () => void }) {
  const { t } = useLanguage();

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-lg font-semibold text-shamba-900">{t("about_title")}</h2>
        <p className="mt-3 text-sm leading-relaxed text-shamba-900/70">{t("about_body")}</p>
        <button
          className="mt-5 w-full rounded-xl bg-shamba-600 py-2.5 text-sm font-semibold text-white hover:bg-shamba-700"
          onClick={onClose}
        >
          {t("close")}
        </button>
      </div>
    </div>
  );
}
