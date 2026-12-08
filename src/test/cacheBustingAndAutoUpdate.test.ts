import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { toast } from "sonner";
import {
  notifyAndActivateUpdate,
  registerAutoUpdateServiceWorker,
  UPDATE_TOAST_MESSAGE_PL,
  UPDATE_TOAST_MESSAGE_EN,
} from "@/utils/serviceWorkerUpdater";

vi.mock("sonner", () => ({
  toast: vi.fn(),
  Toaster: () => null,
}));

describe("Strict Auto-Update & Cache-Busting Mechanisms", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.documentElement.lang = "pl";
  });

  it("enforces strict anti-caching meta tags (Cache-Control, Pragma, Expires) in HTML shell (__root.tsx) and server.ts", () => {
    const rootContent = readFileSync(
      resolve(process.cwd(), "src/routes/__root.tsx"),
      "utf-8"
    );
    expect(rootContent).toContain("Cache-Control");
    expect(rootContent).toContain("no-cache, no-store, must-revalidate");
    expect(rootContent).toContain("Pragma");
    expect(rootContent).toContain("no-cache");
    expect(rootContent).toContain("Expires");
    expect(rootContent).toContain('"0"');

    const serverContent = readFileSync(
      resolve(process.cwd(), "src/server.ts"),
      "utf-8"
    );
    expect(serverContent).toContain("no-cache, no-store, must-revalidate");
    expect(serverContent).toContain('Pragma: "no-cache"');
    expect(serverContent).toContain('Expires: "0"');
  });

  it("configures Vite bundler to generate unique content hashes for all JS and CSS files", () => {
    const viteConfigContent = readFileSync(
      resolve(process.cwd(), "vite.config.ts"),
      "utf-8"
    );
    expect(viteConfigContent).toContain("assets/[name]-[hash].js");
    expect(viteConfigContent).toContain("assets/[name]-[hash][extname]");
  });

  it("includes an auto-updating Service Worker (public/sw.js) with skipWaiting() and clients.claim()", () => {
    const swContent = readFileSync(
      resolve(process.cwd(), "public/sw.js"),
      "utf-8"
    );
    expect(swContent).toContain("self.skipWaiting()");
    expect(swContent).toContain("self.clients.claim()");
    expect(swContent).toContain("SKIP_WAITING");
    expect(swContent).toContain('cache: "no-store"');
  });

  it("triggers skipWaiting() and displays the localized update toast when a new version is detected", () => {
    const postMessageSpy = vi.fn();
    const mockRegistration = {
      waiting: {
        postMessage: postMessageSpy,
      },
    } as unknown as ServiceWorkerRegistration;

    document.documentElement.lang = "pl";
    notifyAndActivateUpdate(mockRegistration);

    expect(postMessageSpy).toHaveBeenCalledWith({ type: "SKIP_WAITING" });
    expect(toast).toHaveBeenCalledWith(
      UPDATE_TOAST_MESSAGE_PL,
      expect.objectContaining({
        id: "trylume-sw-update",
        action: expect.objectContaining({
          label: "Odśwież",
        }),
      })
    );

    document.documentElement.lang = "en";
    notifyAndActivateUpdate(mockRegistration);
    expect(toast).toHaveBeenCalledWith(
      UPDATE_TOAST_MESSAGE_EN,
      expect.objectContaining({
        id: "trylume-sw-update",
        action: expect.objectContaining({
          label: "Refresh",
        }),
      })
    );
  });

  it("registers /sw.js with updateViaCache: 'none'", async () => {
    const registerSpy = vi.fn().mockResolvedValue({
      waiting: null,
      installing: null,
      addEventListener: vi.fn(),
      update: vi.fn().mockResolvedValue(undefined),
    });

    Object.defineProperty(navigator, "serviceWorker", {
      configurable: true,
      value: {
        register: registerSpy,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        controller: {},
      },
    });

    const cleanup = registerAutoUpdateServiceWorker();
    expect(registerSpy).toHaveBeenCalledWith("/sw.js", {
      updateViaCache: "none",
    });
    cleanup();
  });
});
