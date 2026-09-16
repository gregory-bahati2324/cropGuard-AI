import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/Header";
import DiseaseCard from "../components/DiseaseCard";
import MarkdownText from "../components/MarkdownText";
import { useLanguage } from "../hooks/useLanguage";
import { useToast } from "../hooks/useToast";
import { getDiagnosisExplanation } from "../lib/advisoryService";
import { cleanMarkdown } from "../lib/textUtils";
import { friendlyName } from "../lib/prediction";
import type { Prediction } from "../types";

interface ResultState {
  prediction: Prediction;
  imageUrl: string;
}

const VolumeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path d="M4 9v6h4l5 4V5L8 9H4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M17 8.5a5 5 0 0 1 0 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const StopIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
    <rect x="6" y="6" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
    <circle cx="18" cy="5.5" r="2.3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6" cy="12" r="2.3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="18" cy="18.5" r="2.3" stroke="currentColor" strokeWidth="1.5" />
    <path d="m8.1 10.8 7.8-4.3M8.1 13.2l7.8 4.3" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const ChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path
      d="M4 5.5h16v10.5H9.5L5 20v-4H4V5.5Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);
const OfflineIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
    <path d="m3 3 18 18M9.5 9.5A5 5 0 0 0 6 18h11M18 15.5a3.5 3.5 0 0 0-1-6.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default function ResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { showToast } = useToast();

  const state = location.state as ResultState | null;

  const [isLoading, setIsLoading] = useState(true);
  const [explanationText, setExplanationText] = useState("");
  const [isFromLlm, setIsFromLlm] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!state) return;
    let cancelled = false;
    setIsLoading(true);
    getDiagnosisExplanation(state.prediction.label, language).then((result) => {
      if (cancelled) return;
      setExplanationText(result.text);
      setIsFromLlm(result.isFromLlm);
      setIsLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // Re-fetch if the farmer switches language from the drawer mid-read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state?.prediction.label, language]);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  if (!state) {
    navigate("/app", { replace: true });
    return null;
  }

  const { prediction, imageUrl } = state;

  function toggleSpeech() {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    if (!("speechSynthesis" in window)) {
      showToast(t("something_went_wrong"));
      return;
    }
    const utterance = new SpeechSynthesisUtterance(cleanMarkdown(explanationText));
    utterance.lang = language === "sw" ? "sw-TZ" : "en-US";
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }

  async function shareResult() {
    const diseaseName = friendlyName(prediction);
    const cleaned = cleanMarkdown(explanationText);
    const message = `${prediction.crop} diagnosis from CropGuard AI: ${diseaseName}\n\n${cleaned}`;

    if (navigator.share) {
      try {
        await navigator.share({ text: message });
      } catch {
        // Farmer cancelled the share sheet — nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
      showToast(t("share_copied"));
    } catch {
      showToast(t("something_went_wrong"));
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="mx-auto max-w-md px-5 pb-10 pt-4 md:max-w-2xl md:px-8 md:pt-8 lg:max-w-4xl">
        <h1 className="mb-4 text-center font-display text-xl font-semibold text-shamba-900 md:mb-6 md:text-2xl">
          {t("diagnosis_result")}
        </h1>

        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:items-start lg:gap-10">
          {/* Left column on large screens: photo + diagnosis card, stays in view while scrolling the explanation */}
          <div className="lg:sticky lg:top-24">
            <div className="mx-auto h-48 w-48 overflow-hidden rounded-2xl border border-shamba-900/10 shadow-sm md:h-56 md:w-56 lg:h-auto lg:w-full lg:aspect-square">
              <img src={imageUrl} alt={friendlyName(prediction)} className="h-full w-full object-cover" />
            </div>

            <div className="mt-5">
              <DiseaseCard prediction={prediction} />
            </div>
          </div>

          <div className="mt-5 lg:mt-0">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-shamba-200 border-t-shamba-600" />
                <p className="text-sm text-shamba-900/60">{t("getting_explanation")}</p>
              </div>
            ) : (
              <>
                {!isFromLlm && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg bg-shamba-900/5 px-2.5 py-1.5 text-xs text-shamba-900/60">
                    <OfflineIcon />
                    {t("offline_reference")}
                  </div>
                )}
                <div className="rounded-2xl border border-shamba-900/5 bg-white p-5 shadow-sm md:p-6">
                  <MarkdownText text={explanationText} className="text-[15px] text-shamba-900/85 md:text-base" />
                </div>

                <div className="mt-4 flex gap-2.5 md:max-w-sm">
                  <button
                    onClick={toggleSpeech}
                    className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl border border-shamba-300 px-3 text-sm font-medium text-shamba-700 transition-colors hover:bg-shamba-50"
                  >
                    {isSpeaking ? <StopIcon /> : <VolumeIcon />}
                    {t(isSpeaking ? "stop" : "listen")}
                  </button>
                  <button
                    onClick={shareResult}
                    className="flex h-11 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl border border-shamba-300 px-3 text-sm font-medium text-shamba-700 transition-colors hover:bg-shamba-50"
                  >
                    <ShareIcon />
                    {t("share")}
                  </button>
                </div>

                <button
                  onClick={() =>
                    navigate("/chat", {
                      state: { label: prediction.label, crop: prediction.crop, diseaseName: friendlyName(prediction) },
                    })
                  }
                  className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-shamba-600 text-sm font-semibold text-white hover:bg-shamba-700 md:max-w-sm"
                >
                  <ChatIcon />
                  {t("ask_followup")}
                </button>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
