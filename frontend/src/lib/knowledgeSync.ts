import { useCallback, useEffect } from "react";
import { getKnowledgeDocs, getKnowledgeVersion } from "../lib/api";
import { LocalCache } from "../lib/localCache";

/** Implements the "fetch once, cache locally, auto-refresh silently"
 * pattern for the disease knowledge docs.
 *
 * refreshIfNeeded() is safe to call anytime, as often as you like:
 * - If offline: fails silently, app keeps using whatever's cached.
 * - If online and cache is already up to date: does one tiny version
 *   check and stops — no wasted downloading.
 * - If online and cache is outdated (or empty, e.g. first visit):
 *   downloads the full doc set and updates the cache automatically. */
async function refreshIfNeeded(): Promise<void> {
  try {
    const serverVersion = await getKnowledgeVersion();
    const cachedVersion = LocalCache.getCachedVersion();
    const needsRefresh = serverVersion.version !== cachedVersion || !LocalCache.hasAnyCachedData;

    if (needsRefresh) {
      const docsResponse = await getKnowledgeDocs();
      LocalCache.saveKnowledge(docsResponse.version, docsResponse.updated_at, docsResponse.docs);
    }
  } catch {
    // No internet, or backend unreachable — silently keep using whatever
    // is already cached. This is expected and fine; it's exactly the
    // offline-first behavior the app is designed for.
  }
}

/** Call once near the top of the app. Refreshes on mount, and again
 * whenever the tab regains focus/visibility (the web equivalent of the
 * original app's AppLifecycleState.resumed hook — catches the moment a
 * farmer regains signal and reopens/refocuses the app). */
export function useKnowledgeSync() {
  useEffect(() => {
    refreshIfNeeded();

    function onVisible() {
      if (document.visibilityState === "visible") refreshIfNeeded();
    }
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", refreshIfNeeded);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", refreshIfNeeded);
    };
  }, []);

  return { refreshIfNeeded: useCallback(refreshIfNeeded, []) };
}
