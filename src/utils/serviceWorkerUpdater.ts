import { toast } from "sonner";

export const UPDATE_TOAST_MESSAGE_PL =
  "Nowa wersja dostępna. Odśwież aplikację.";
export const UPDATE_TOAST_MESSAGE_EN = "Update available. Refresh app.";

let isRefreshing = false;

async function purgeBrowserCaches(): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(keys.map((key) => window.caches.delete(key)));
  } catch {
    // Ignore CacheStorage permission errors in restricted contexts
  }
}

/**
 * Prompts user with an elegant toast notification and triggers skipWaiting()
 * when a new Service Worker version is waiting or installed.
 */
export function notifyAndActivateUpdate(
  registration?: ServiceWorkerRegistration | null
): void {
  if (registration?.waiting) {
    registration.waiting.postMessage({ type: "SKIP_WAITING" });
  }

  const isEnglish =
    typeof document !== "undefined" &&
    document.documentElement.lang?.toLowerCase().startsWith("en");

  toast(isEnglish ? UPDATE_TOAST_MESSAGE_EN : UPDATE_TOAST_MESSAGE_PL, {
    id: "trylume-sw-update",
    duration: Infinity,
    action: {
      label: isEnglish ? "Refresh" : "Odśwież",
      onClick: () => {
        if (registration?.waiting) {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        void purgeBrowserCaches().finally(() => {
          window.location.reload();
        });
      },
    },
  });
}

/**
 * Registers the Service Worker with strict cache-busting (`updateViaCache: 'none'`),
 * handles iOS Safari Back-Forward Cache (`pageshow` with `event.persisted`),
 * and recovers from stale chunk errors (`vite:preloadError`).
 */
export function registerAutoUpdateServiceWorker(): () => void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return () => {};
  }

  const onControllerChange = () => {
    if (isRefreshing) return;
    isRefreshing = true;
    window.location.reload();
  };

  navigator.serviceWorker.addEventListener(
    "controllerchange",
    onControllerChange
  );

  let updateInterval: ReturnType<typeof setInterval> | null = null;
  let activeRegistration: ServiceWorkerRegistration | null = null;

  const checkForUpdates = () => {
    activeRegistration?.update().catch(() => {
      // Ignore network offline errors during background update check
    });
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      checkForUpdates();
    }
  };

  // iOS Safari Back-Forward Cache (bfcache) handler:
  // When Safari restores a frozen page from bfcache, force cache purge & SW update check.
  const onPageShow = (event: PageTransitionEvent) => {
    if (event.persisted) {
      navigator.serviceWorker.controller?.postMessage({ type: "PURGE_CACHES" });
      void purgeBrowserCaches();
      checkForUpdates();
      if (activeRegistration?.waiting) {
        notifyAndActivateUpdate(activeRegistration);
      }
    }
  };

  // Recover automatically if a new deployment invalidated old lazy-loaded JS chunks
  const onPreloadError = () => {
    if (isRefreshing) return;
    isRefreshing = true;
    void purgeBrowserCaches().finally(() => {
      window.location.reload();
    });
  };

  window.addEventListener("pageshow", onPageShow);
  window.addEventListener("vite:preloadError", onPreloadError);

  navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((registration) => {
      activeRegistration = registration;

      // If a waiting worker already exists, notify & activate immediately
      if (registration.waiting) {
        notifyAndActivateUpdate(registration);
      }

      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            notifyAndActivateUpdate(registration);
          }
        });
      });

      // Poll for updates every 5 minutes and whenever the tab becomes visible
      updateInterval = setInterval(checkForUpdates, 5 * 60 * 1000);
      document.addEventListener("visibilitychange", onVisibilityChange);
    })
    .catch(() => {
      // Ignore registration errors in unsupported/restricted environments
    });

  return () => {
    navigator.serviceWorker.removeEventListener(
      "controllerchange",
      onControllerChange
    );
    if (updateInterval) clearInterval(updateInterval);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pageshow", onPageShow);
    window.removeEventListener("vite:preloadError", onPreloadError);
  };
}
