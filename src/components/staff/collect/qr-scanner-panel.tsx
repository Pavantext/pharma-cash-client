"use client";

import { Button, Spinner } from "@heroui/react";
import { CameraOff, Phone } from "lucide-react";
import type QrScanner from "qr-scanner";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/providers/locale-provider";

type CameraState = "starting" | "scanning" | "blocked" | "no-camera";

type QrScannerPanelProps = {
  /** Called once with the first code read; the camera stops until the panel remounts. */
  onToken: (token: string) => void;
  /** The code is being checked with the server. */
  isReading: boolean;
  onUsePhone: () => void;
};

async function cameraBlocked(): Promise<boolean> {
  try {
    const status = await navigator.permissions.query({
      name: "camera" as PermissionName,
    });
    return status.state === "denied";
  } catch {
    // Firefox can't query the camera permission; assume it was refused.
    return true;
  }
}

/**
 * Live camera that reads the customer's payment QR. Uses the browser's
 * BarcodeDetector when there is one, otherwise qr-scanner's worker (a blob: URL,
 * allowed by our CSP). Remount it (change its key) to scan again.
 */
export function QrScannerPanel({
  onToken,
  isReading,
  onUsePhone,
}: QrScannerPanelProps) {
  const { t } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const onTokenRef = useRef(onToken);
  const [state, setState] = useState<CameraState>("starting");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    onTokenRef.current = onToken;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` restarts the camera
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let scanner: QrScanner | null = null;
    let cancelled = false;
    let delivered = false;
    setState("starting");

    void (async () => {
      const { default: Scanner } = await import("qr-scanner");
      if (cancelled) return;
      if (!(await Scanner.hasCamera())) {
        if (!cancelled) setState("no-camera");
        return;
      }
      scanner = new Scanner(
        video,
        (result) => {
          const data = result.data.trim();
          if (!data || delivered) return;
          delivered = true;
          scanner?.stop();
          onTokenRef.current(data);
        },
        {
          preferredCamera: "environment",
          highlightScanRegion: true,
          highlightCodeOutline: true,
          maxScansPerSecond: 8,
          returnDetailedScanResult: true,
        },
      );
      try {
        await scanner.start();
        if (!cancelled) setState("scanning");
      } catch {
        if (cancelled) return;
        setState((await cameraBlocked()) ? "blocked" : "no-camera");
      }
    })();

    return () => {
      cancelled = true;
      scanner?.destroy();
    };
  }, [attempt]);

  const unavailable = state === "blocked" || state === "no-camera";

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-[1.25rem] bg-ink">
        <video
          ref={videoRef}
          muted
          playsInline
          aria-label={t.counter.scanHint}
          className="aspect-square w-full object-cover"
        />
        {state === "starting" || isReading ? (
          <div className="absolute inset-0 grid place-items-center bg-ink/60 text-slip">
            <div className="flex flex-col items-center gap-3">
              <Spinner color="current" />
              {isReading ? (
                <p className="font-semibold">{t.counter.reading}</p>
              ) : null}
            </div>
          </div>
        ) : null}
        {unavailable ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-ink p-6 text-center text-slip">
            <CameraOff size={36} aria-hidden="true" />
            <p role="alert" className="max-w-xs text-pretty">
              {state === "blocked"
                ? t.counter.cameraDenied
                : t.counter.noCamera}
            </p>
            {state === "blocked" ? (
              <Button
                variant="secondary"
                className="min-h-12"
                onPress={() => setAttempt((n) => n + 1)}
              >
                {t.counter.startCamera}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      <p className="text-center text-ink-soft text-pretty">
        {t.counter.scanHint}
      </p>
      <Button
        variant="ghost"
        className="min-h-12 self-center"
        onPress={onUsePhone}
      >
        <Phone size={18} aria-hidden="true" />
        {t.counter.usePhone}
      </Button>
    </div>
  );
}
