"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type InstallState = "installed" | "prompt" | "ios" | "unavailable";

/** Android and desktop Chrome offer an install prompt; iOS needs Share → Add to Home Screen. */
export function usePwaInstall() {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  const [state, setState] = useState<InstallState>("unavailable");

  useEffect(() => {
    const iosStandalone =
      "standalone" in navigator && Boolean(navigator.standalone);
    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      iosStandalone
    ) {
      setState("installed");
      return;
    }
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setState("ios");

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as InstallPromptEvent);
      setState("prompt");
    };
    const onInstalled = () => setState("installed");
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setState("installed");
    setDeferred(null);
  };

  return { state, install };
}
