import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import SampleThumb from "../components/SampleThumb";
import { useLanguage } from "../hooks/useLanguage";

const CROPS = ["maize", "bean"] as const;

const CameraStepIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-shamba-700" aria-hidden="true">
    <path
      d="M4 8.5A1.5 1.5 0 0 1 5.5 7h1.8l1-1.5h7.4l1 1.5h1.8A1.5 1.5 0 0 1 20 8.5v9A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5v-9Z"
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <circle cx="12" cy="13" r="3" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
const SearchStepIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-shamba-700" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="m20 20-4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const HeartStepIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-shamba-700" aria-hidden="true">
    <path
      d="M12 20s-7-4.4-9.3-8.7C1.3 8 2.7 5 6 5c2 0 3.3 1 4 2.3C10.7 6 12 5 14 5c3.3 0 4.7 3 3.3 6.3C15 15.6 12 20 12 20Z"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function StepRow({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-4 md:gap-5">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-shamba-50 md:h-12 md:w-12">
        {icon}
      </div>
      <p className="text-[15px] text-shamba-900/90 md:text-base">{text}</p>
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-cream">
      <Header transparent />

      <main className="mx-auto max-w-md px-6 pb-14 pt-2 md:max-w-3xl md:px-10 md:pt-10 lg:max-w-5xl lg:px-12">
        {/*
          Mobile: everything stacks in DOM order (hero, visual, steps, cta).
          md+: a two-column layout via CSS grid-template-areas — the areas
          only take effect once `md:grid` switches display to grid, so the
          mobile flow above is untouched.
        */}
        <div
          className="md:grid md:grid-cols-[1.1fr_0.9fr] md:items-start md:gap-x-16 lg:gap-x-20"
          style={{ gridTemplateAreas: `"hero visual" "steps visual" "cta visual"` }}
        >
          {/* Hero text */}
          <div style={{ gridArea: "hero" }} className="flex flex-col items-center text-center md:items-start md:text-left">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-shamba-600 md:h-24 md:w-24">
              <svg viewBox="0 0 24 24" fill="none" className="h-10 w-10 text-white md:h-12 md:w-12" aria-hidden="true">
                <path d="M12 3c4.5 0 8 3.5 8 8 0 5-4 9-8 9s-8-4-8-9c0-4.5 3.5-8 8-8Z" stroke="currentColor" strokeWidth="1.6" />
                <path d="M12 5v13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="mt-4 font-display text-3xl font-bold text-shamba-900 md:mt-6 md:text-4xl lg:text-5xl">
              CropGuard AI
            </h1>
            <p className="mt-2 max-w-sm whitespace-pre-line text-[15px] leading-relaxed text-shamba-900/60 md:mt-3 md:max-w-md md:text-lg">
              {t("landing_subtitle")}
            </p>
          </div>

          {/* Visual: sample gallery card */}
          <div style={{ gridArea: "visual" }} className="mt-8 md:mt-0">
            <div className="rounded-2xl border border-shamba-100 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-[15px] font-semibold text-shamba-900 md:text-base">{t("what_to_look_for")}</h2>
              <div className="mt-3 flex gap-5 overflow-x-auto pb-1 md:flex-col md:gap-4 md:overflow-visible">
                {CROPS.map((crop) => (
                  <div key={crop} className="flex shrink-0 items-center gap-3 md:justify-center">
                    <SampleThumb src={`/samples/${crop}_healthy.jpg`} label={t("healthy")} tone="healthy" />
                    <SampleThumb src={`/samples/${crop}_disease.jpg`} label={t("diseased")} tone="diseased" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* How it works */}
          <section style={{ gridArea: "steps" }} className="mt-8 flex flex-col gap-4 md:mt-10 md:gap-5">
            <StepRow icon={<CameraStepIcon />} text={t("step_photo")} />
            <StepRow icon={<SearchStepIcon />} text={t("step_check")} />
            <StepRow icon={<HeartStepIcon />} text={t("step_result")} />
          </section>

          {/* CTA */}
          <div style={{ gridArea: "cta" }} className="mt-9 md:mt-10 md:max-w-sm">
            <button
              onClick={() => navigate("/app")}
              className="h-14 w-full rounded-2xl bg-shamba-600 text-lg font-semibold text-white shadow-sm transition hover:bg-shamba-700 active:scale-[0.99]"
            >
              {t("get_started")}
            </button>
            <p className="mt-2 text-center text-[13px] text-shamba-900/40 md:text-left">{t("works_for")}</p>
            <p className="text-center text-[12px] text-shamba-900/30 md:text-left">{t("banana_coming_soon")}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
