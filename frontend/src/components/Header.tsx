import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AppDrawer from "./AppDrawer";
import AboutDialog from "./AboutDialog";
import { useLanguage } from "../hooks/useLanguage";

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export default function Header({ transparent = false }: { transparent?: boolean }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <>
      <header
        className={`sticky top-0 z-30 ${
          transparent ? "bg-transparent" : "border-b border-shamba-100 bg-cream/95 backdrop-blur"
        }`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 md:px-8">
          <button
            onClick={() => navigate("/")}
            className="font-display text-lg font-semibold text-shamba-900 md:text-xl"
          >
            CropGuard AI
          </button>

          {/* Tablet/desktop: inline nav, no drawer needed */}
          <nav className="hidden items-center gap-1 md:flex">
            <div className="mr-1 flex overflow-hidden rounded-full border border-shamba-200">
              {(["en", "sw"] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-3 py-1.5 text-sm font-medium transition ${
                    language === lang ? "bg-shamba-600 text-white" : "text-shamba-700 hover:bg-shamba-50"
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              onClick={() => navigate("/chat-history")}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-shamba-700 hover:bg-shamba-50"
            >
              {t("chat_history")}
            </button>
            <button
              onClick={() => setAboutOpen(true)}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-shamba-700 hover:bg-shamba-50"
            >
              {t("about")}
            </button>
          </nav>

          {/* Mobile: hamburger + slide-over drawer */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="rounded-full p-2 text-shamba-800 hover:bg-shamba-100 md:hidden"
            aria-label="Open menu"
          >
            <MenuIcon />
          </button>
        </div>
      </header>

      <AppDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      {aboutOpen && <AboutDialog onClose={() => setAboutOpen(false)} />}
    </>
  );
}
