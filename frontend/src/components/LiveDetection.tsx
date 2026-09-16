import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../hooks/useLanguage";
import { predictLeaf, ApiError, PredictionRejectedError, type PredictionRejectionReason } from "../lib/api";
import { friendlyName, isHealthy } from "../lib/prediction";
import type { Prediction } from "../types";

// How often to sample a frame. Real-time doesn't mean "every animation
// frame" here — each sample is a full round trip to the model, so this is
// a deliberate trade-off between responsiveness and not hammering the
// backend / draining a phone's battery and data plan. See
// backend/README.md "Real-time detection" for tuning notes.
const LIVE_DETECT_INTERVAL_MS = 1200;
const LIVE_DETECT_MAX_WIDTH = 640; // downscale frames before sending — speed over resolution
const LIVE_DETECT_TIMEOUT_MS = 8000; // a slow/dropped response should be skipped, not block the next tick

type HudState =
  | { kind: "starting" }
  | { kind: "analyzing" }
  | { kind: "no_leaf" }
  | { kind: "unsupported_crop"; crop: string | null }
  | { kind: "condition_unclear" }
  | { kind: "model_unavailable" }
  | { kind: "connection_issue" }
  | { kind: "success"; prediction: Prediction };

interface GoodReading {
  prediction: Prediction;
  blob: Blob;
  imageUrl: string;
}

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
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
    <path d="M4 12.5 9.5 18 20 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Small colored status dot: green while we have something usable
 * (a fresh diagnosis), amber while actively working something out,
 * neutral while just waiting for a leaf to appear in frame. */
function StatusDot({ tone }: { tone: "idle" | "working" | "good" | "warn" }) {
  const color =
    tone === "good" ? "bg-shamba-400" : tone === "warn" ? "bg-clay-400" : tone === "working" ? "bg-maize-300 animate-pulse" : "bg-white/40";
  return <span className={`inline-block h-2 w-2 shrink-0 rounded-full ${color}`} />;
}

export default function LiveDetection({
  onUseReading,
  onClose,
}: {
  onUseReading: (prediction: Prediction, imageUrl: string) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const inFlightRef = useRef(false);
  const goodReadingRef = useRef<GoodReading | null>(null);

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [hud, setHud] = useState<HudState>({ kind: "starting" });
  const [hasGoodReading, setHasGoodReading] = useState(false);

  // --- Camera lifecycle ---
  useEffect(() => {
    let cancelled = false;
    setCameraReady(false);
    setCameraError(null);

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
        setCameraReady(true);
      } catch (e) {
        if (cancelled) return;
        if (e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "PermissionDeniedError")) {
          setCameraError(t("camera_permission_denied"));
        } else if (e instanceof DOMException && e.name === "NotFoundError") {
          setCameraError(t("no_camera_found"));
        } else {
          setCameraError(e instanceof Error ? e.message : String(e));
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

  // Release the object URL of any unused captured reading when we're done
  // with it, so repeated frames don't leak memory over a long session.
  useEffect(() => {
    return () => {
      if (goodReadingRef.current) URL.revokeObjectURL(goodReadingRef.current.imageUrl);
    };
  }, []);

  // --- Sampling loop ---
  useEffect(() => {
    if (!cameraReady || cameraError) return;

    async function tick() {
      const video = videoRef.current;
      if (!video || inFlightRef.current || video.readyState < 2) return;

      const scale = Math.min(1, LIVE_DETECT_MAX_WIDTH / video.videoWidth);
      const canvas = canvasRef.current ?? document.createElement("canvas");
      canvasRef.current = canvas;
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.75));
      if (!blob) return;

      inFlightRef.current = true;
      setHud((prev) => (prev.kind === "success" ? prev : { kind: "analyzing" }));

      try {
        const prediction = await predictLeaf(blob, { confidence: 0.5, timeoutMs: LIVE_DETECT_TIMEOUT_MS });

        const previous = goodReadingRef.current;
        if (previous) URL.revokeObjectURL(previous.imageUrl);
        const imageUrl = URL.createObjectURL(blob);
        goodReadingRef.current = { prediction, blob, imageUrl };
        setHasGoodReading(true);
        setHud({ kind: "success", prediction });
      } catch (e) {
        if (e instanceof PredictionRejectedError) {
          const reason: PredictionRejectionReason = e.reason;
          if (reason === "no_leaf" || reason === "unsupported_crop") {
            // The frame changed to something else — a stale "good" reading
            // from a previous leaf shouldn't still be offered as current.
            if (goodReadingRef.current) URL.revokeObjectURL(goodReadingRef.current.imageUrl);
            goodReadingRef.current = null;
            setHasGoodReading(false);
          }
          setHud(
            reason === "unsupported_crop"
              ? { kind: "unsupported_crop", crop: e.crop }
              : reason === "condition_unclear"
                ? { kind: "condition_unclear" }
                : reason === "model_unavailable"
                  ? { kind: "model_unavailable" }
                  : { kind: "no_leaf" },
          );
        } else if (e instanceof ApiError) {
          // Network hiccup / timeout — don't discard a good reading over one
          // dropped frame, just flag the connection and try again next tick.
          setHud({ kind: "connection_issue" });
        }
      } finally {
        inFlightRef.current = false;
      }
    }

    tick(); // sample immediately on start, don't wait a full interval
    intervalRef.current = setInterval(tick, LIVE_DETECT_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [cameraReady, cameraError]);

  function handleUseReading() {
    const reading = goodReadingRef.current;
    if (!reading) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    onUseReading(reading.prediction, reading.imageUrl);
  }

  const hudCopy = (() => {
    switch (hud.kind) {
      case "starting":
        return { text: t("live_point_at_leaf"), tone: "idle" as const };
      case "analyzing":
        return { text: t("live_analyzing"), tone: "working" as const };
      case "no_leaf":
        return { text: t("live_point_at_leaf"), tone: "idle" as const };
      case "unsupported_crop":
        return {
          text: t("live_unsupported_crop").replace("{crop}", hud.crop ? hud.crop[0].toUpperCase() + hud.crop.slice(1) : "?"),
          tone: "warn" as const,
        };
      case "condition_unclear":
        return { text: t("live_condition_unclear"), tone: "working" as const };
      case "model_unavailable":
        return { text: t("live_model_unavailable"), tone: "warn" as const };
      case "connection_issue":
        return { text: t("live_connection_issue"), tone: "warn" as const };
      case "success": {
        const healthy = isHealthy(hud.prediction);
        const pct = Math.round(hud.prediction.confidence * 100);
        return {
          text: `${hud.prediction.crop} · ${friendlyName(hud.prediction)} (${pct}%)`,
          tone: healthy ? ("good" as const) : ("warn" as const),
        };
      }
    }
  })();

  return (
    <div className="fixed inset-0 z-[70] flex flex-col bg-black">
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={onClose} className="rounded-full bg-black/40 p-2" aria-label={t("back")}>
          <CloseIcon />
        </button>
        <span className="text-sm font-medium text-white">{t("real_time_detection")}</span>
        <button
          onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
          className="rounded-full bg-black/40 p-2"
          aria-label={t("switch_camera")}
        >
          <SwitchIcon />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center md:p-8">
        {cameraError ? (
          <div className="flex h-full items-center justify-center p-8 text-center text-sm text-white">{cameraError}</div>
        ) : (
          <div className="relative h-full w-full overflow-hidden md:aspect-[3/4] md:h-auto md:max-h-[70vh] md:w-auto md:max-w-md md:rounded-3xl">
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
            {!cameraReady && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              </div>
            )}

            {/* A soft framing guide — purely visual, doesn't constrain what's sent */}
            {cameraReady && (
              <div className="pointer-events-none absolute inset-8 rounded-3xl border-2 border-dashed border-white/30 md:inset-10" />
            )}

            {/* HUD */}
            {cameraReady && (
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-2xl bg-black/55 px-4 py-3 backdrop-blur-sm">
                <StatusDot tone={hudCopy.tone} />
                <span className="flex-1 truncate text-sm font-medium text-white">{hudCopy.text}</span>
                {hud.kind === "success" && !isHealthy(hud.prediction) && (
                  <span className="rounded-full bg-clay-500/90 px-2 py-0.5 text-[11px] font-semibold text-white">!</span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {!cameraError && (
        <div className="flex items-center justify-center gap-3 px-4 pb-9 pt-4">
          <button
            onClick={onClose}
            className="h-12 rounded-xl border border-white/25 px-5 text-sm font-medium text-white hover:bg-white/10"
          >
            {t("stop_live_detection")}
          </button>
          <button
            onClick={handleUseReading}
            disabled={!hasGoodReading}
            className="flex h-12 flex-1 max-w-xs items-center justify-center gap-2 rounded-xl bg-shamba-500 px-5 text-sm font-semibold text-white shadow-lg transition disabled:cursor-not-allowed disabled:bg-white/15 disabled:text-white/40"
          >
            <CheckIcon />
            {t("use_this_reading")}
          </button>
        </div>
      )}
    </div>
  );
}
