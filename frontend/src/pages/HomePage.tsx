import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import CameraCapture from "../components/CameraCapture";
import LiveDetection from "../components/LiveDetection";
import { useLanguage } from "../hooks/useLanguage";
import { useToast } from "../hooks/useToast";
import { predictLeaf, ApiError } from "../lib/api";
import { useKnowledgeSync } from "../lib/knowledgeSync";
import type { Prediction } from "../types";

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path
      d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.8l1-1.5h7.4l1 1.5h1.8A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
const GalleryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
    <path d="m5 16 4.2-4.6a1.5 1.5 0 0 1 2.2.05L14 15l1.4-1.5a1.5 1.5 0 0 1 2.2 0L19 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="8.3" cy="8.5" r="1.3" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);
const ScanIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
    <path
      d="M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M20 8V6a2 2 0 0 0-2-2h-2M20 16v2a2 2 0 0 1-2 2h-2M4 12h16"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const LeafIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-20 w-20 text-shamba-500 md:h-24 md:w-24" aria-hidden="true">
    <path d="M12 3c4.5 0 8 3.5 8 8 0 5-4 9-8 9s-8-4-8-9c0-4.5 3.5-8 8-8Z" stroke="currentColor" strokeWidth="1.4" />
    <path d="M12 5v13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export default function HomePage() {
  useKnowledgeSync();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [cameraOpen, setCameraOpen] = useState(false);
  const [liveOpen, setLiveOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function classifyAndNavigate(blob: Blob) {
    setIsLoading(true);
    try {
      const prediction = await predictLeaf(blob);
      const imageUrl = URL.createObjectURL(blob);
      navigate("/result", { state: { prediction, imageUrl } });
    } catch (e) {
      const message = e instanceof ApiError || e instanceof Error ? e.message : String(e);
      showToast(`${t("something_went_wrong")}: ${message}`);
    } finally {
      setIsLoading(false);
    }
  }

  function handleGalleryFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow picking the same file again later
    if (file) classifyAndNavigate(file);
  }

  // The live detector already has a fresh, successful prediction by the
  // time the farmer taps "Use this reading" — no need to hit /predict
  // again, just hand the same result straight to the result page.
  function handleLiveReading(prediction: Prediction, imageUrl: string) {
    setLiveOpen(false);
    navigate("/result", { state: { prediction, imageUrl } });
  }

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main className="mx-auto flex min-h-[calc(100vh-57px)] max-w-md flex-col items-center justify-center px-6 py-10 md:max-w-lg">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-shamba-200 border-t-shamba-600" />
            <p className="text-shamba-900/70">{t("checking_leaf")}</p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-8 text-center md:rounded-3xl md:border md:border-shamba-100 md:bg-white md:p-12 md:shadow-sm">
            <LeafIcon />
            <p className="text-[16px] text-shamba-900/80 md:text-lg">{t("capture_intro")}</p>

            <div className="flex w-full max-w-xs flex-col gap-3">
              <button
                onClick={() => setLiveOpen(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-shamba-600 font-semibold text-white shadow-sm hover:bg-shamba-700"
              >
                <ScanIcon />
                {t("real_time_detection")}
              </button>
              <button
                onClick={() => setCameraOpen(true)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-shamba-300 font-semibold text-shamba-700 hover:bg-shamba-50"
              >
                <CameraIcon />
                {t("take_photo")}
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-shamba-300 font-semibold text-shamba-700 hover:bg-shamba-50"
              >
                <GalleryIcon />
                {t("upload_gallery")}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleGalleryFile}
              />
            </div>
          </div>
        )}
      </main>

      {cameraOpen && (
        <CameraCapture
          onCapture={(blob) => {
            setCameraOpen(false);
            classifyAndNavigate(blob);
          }}
          onClose={() => setCameraOpen(false)}
        />
      )}

      {liveOpen && <LiveDetection onUseReading={handleLiveReading} onClose={() => setLiveOpen(false)} />}
    </div>
  );
}
