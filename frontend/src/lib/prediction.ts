import type { Prediction } from "../types";

/** True if the predicted label is one of the "healthy" classes rather
 * than a disease, e.g. "Maize-healthy-leaf". */
export function isHealthy(prediction: Pick<Prediction, "label">): boolean {
  return prediction.label.toLowerCase().includes("healthy");
}

/** A farmer-friendly version of the raw label, e.g.
 * "Maize-streak-virus-leaf" -> "Streak Virus", "Bean-anthra-leaf" -> "Anthracnose".
 * Used anywhere the app displays the diagnosis — the raw hyphenated
 * classifier label is an internal detail, not something a farmer should
 * have to read. */
export function friendlyName(prediction: Pick<Prediction, "label" | "crop">): string {
  if (isHealthy(prediction)) return "Healthy";

  const withoutCrop = prediction.label.replace(`${prediction.crop}-`, "");
  const cleaned = withoutCrop
    .replaceAll("-leaf", "")
    .replaceAll("anthra", "anthracnose")
    .replaceAll("-", " ");

  return cleaned
    .split(" ")
    .filter(Boolean)
    .map((word: string) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
