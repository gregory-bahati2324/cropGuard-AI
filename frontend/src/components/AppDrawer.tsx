import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../hooks/useLanguage";
import AboutDialog from "./AboutDialog";

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const LeafIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7 text-white" aria-hidden="true">
    <path d="M12 3c4.5 0 8 3.5 8 8 0 5-4 9-8 9s-8-4-8-9c0-4.5 3.5-8 8-8Z" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 5v13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M4 11.5 12 4l8 7.5M6 10v9h12v-9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path d="M3 12a9 9 0 1 0 3-6.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M3 4v4h4M12 8v4l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const InfoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M12 11v5.5M12 8v.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export default function AppDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { language, setLanguage, t } = useLanguage();
  const [aboutOpen, setAboutOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[85vw] max-w-xs flex-col bg-white shadow-2xl transition-transform duration-200 md:hidden ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Menu"
        aria-hidden={!open}
      >
        <div className="flex items-center gap-3 bg-shamba-600 px-5 py-6">
          <LeafIcon />
          <span className="font-display text-lg font-semibold text-white">CropGuard AI</span>
          <button onClick={onClose} className="ml-auto rounded-full p-1 text-white/80 hover:bg-white/10" aria-label={t("close")}>
            <CloseIcon />
          </button>
        </div>

        <nav className="flex flex-1 flex-col overflow-y-auto py-2">
          <button
            className="flex items-center gap-3 px-5 py-3 text-left text-shamba-900 hover:bg-shamba-50"
            onClick={() => {
              onClose();
              navigate("/");
            }}
          >
            <HomeIcon />
            {t("welcome_screen")}
          </button>

          <button
            className="flex items-center gap-3 px-5 py-3 text-left text-shamba-900 hover:bg-shamba-50"
            onClick={() => {
              onClose();
              navigate("/chat-history");
            }}
          >
            <HistoryIcon />
            {t("chat_history")}
          </button>

          <div className="my-2 border-t border-shamba-100" />

          <p className="px-5 pb-2 pt-1 text-xs font-semibold tracking-wide text-shamba-900/40">{t("language")}</p>
          {(["en", "sw"] as const).map((lang) => (
            <label key={lang} className="flex cursor-pointer items-center gap-3 px-5 py-2.5 hover:bg-shamba-50">
              <input
                type="radio"
                name="language"
                checked={language === lang}
                onChange={() => setLanguage(lang)}
                className="h-4 w-4 accent-shamba-600"
              />
              <span className="text-shamba-900">{lang === "en" ? "English" : "Kiswahili"}</span>
            </label>
          ))}

          <div className="my-2 border-t border-shamba-100" />

          <button
            className="flex items-center gap-3 px-5 py-3 text-left text-shamba-900 hover:bg-shamba-50"
            onClick={() => setAboutOpen(true)}
          >
            <InfoIcon />
            {t("about")}
          </button>
        </nav>
      </aside>

      {/* About dialog */}
      {aboutOpen && <AboutDialog onClose={() => setAboutOpen(false)} />}
    </>
  );
}
