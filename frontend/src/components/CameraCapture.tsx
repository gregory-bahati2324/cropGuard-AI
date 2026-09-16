import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../hooks/useLanguage";

const CameraIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8 text-shamba-900" aria-hidden="true">
    <path
      d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.8l1-1.5h7.4l1 1.5h1.8A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="13" r="3.2" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
const SwitchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
    <path
      d="M4 8h3l1.5-2h7L17 8h3v10H4V8Z M9 13a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Shows a live camera preview inside the app, mirroring the original
 * app's in-app camera screen. Calls onCapture(blob) with a JPEG blob, or
 * onClose() if the farmer backs out without taking a photo. */
export default function CameraCapture({
  onCapture,
  onClose,
}: {
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [capturing, setCapturing] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setError(null);

    async function start() {
      try {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1024 }, height: { ideal: 1024 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setReady(true);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")) {
          setError(t("camera_permission_denied"));
        } else if (e instanceof DOMException && e.name === "NotFoundError") {
          setError(t("no_camera_found"));
        } else {
          setError(e instanceof Error ? e.message : String(e));
        }
      }
    }

    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facingMode]);

  function capture() {
    const video = videoRef.current;
    if (!video || capturing) return;
    setCapturing(true);

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCapturing(false);
      return;
    }
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        setCapturing(false);
        if (blob) onCapture(blob);
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black">
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onClose} className="rounded-full bg-black/40 p-2" aria-label={t("back")}>
          <CloseIcon />
        </button>
        <span className="text-sm font-medium text-white">{t("take_photo_title")}</span>
        <button
          onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
          className="rounded-full bg-black/40 p-2"
          aria-label={t("switch_camera")}
        >
          <SwitchIcon />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center md:p-8">
        {error ? (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm text-white">{error}</div>
        ) : (
          <div className="relative h-full w-full overflow-hidden md:aspect-[3/4] md:h-auto md:max-h-[75vh] md:w-auto md:max-w-md md:rounded-3xl">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              </div>
            )}
          </div>
        )}
      </div>

      {!error && (
        <div className="flex items-center justify-center pb-9 pt-5">
          <button
            onClick={capture}
            disabled={!ready || capturing}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-lg disabled:opacity-60"
            aria-label={t("capture")}
          >
            {capturing ? (
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-shamba-300 border-t-shamba-700" />
            ) : (
              <CameraIcon />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
