"use client";

import { Spinner } from "@heroui/react";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useGoogleLogin } from "@/hooks/auth/use-login";
import type { SessionContext } from "@/lib/api/types";
import { useI18n } from "@/providers/locale-provider";

// Minimal typing for Google Identity Services (accounts.google.com/gsi/client).
type GoogleCredentialResponse = { credential: string };

type GoogleButtonOptions = {
  type: "standard" | "icon";
  theme: "outline" | "filled_blue" | "filled_black";
  size: "large" | "medium" | "small";
  text: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape: "rectangular" | "pill" | "circle" | "square";
  logo_alignment: "left" | "center";
  width: number;
  locale: string;
};

type GoogleIdentityApi = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    ux_mode: "popup" | "redirect";
    cancel_on_tap_outside: boolean;
  }) => void;
  renderButton: (parent: HTMLElement, options: GoogleButtonOptions) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentityApi } };
  }
}

const GSI_SRC = "https://accounts.google.com/gsi/client";
const MAX_WIDTH = 400;

type GoogleButtonProps = {
  clientId: string;
  onSignedIn: (session: SessionContext) => void;
  onError: (error: unknown) => void;
};

/** "Continue with Google" — Google renders the button; we verify the ID token server-side. */
export function GoogleButton({
  clientId,
  onSignedIn,
  onError,
}: GoogleButtonProps) {
  const { locale } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const googleLogin = useGoogleLogin();

  // Google keeps the callback from the first initialize(), so it reads the
  // latest handlers through a ref instead of re-initialising on every render.
  const handlersRef = useRef({
    onSignedIn,
    onError,
    signIn: googleLogin.mutateAsync,
  });
  useEffect(() => {
    handlersRef.current = {
      onSignedIn,
      onError,
      signIn: googleLogin.mutateAsync,
    };
  }, [onSignedIn, onError, googleLogin.mutateAsync]);

  useEffect(() => {
    if (window.google?.accounts?.id) setIsReady(true);
  }, []);

  useEffect(() => {
    const api = window.google?.accounts?.id;
    const container = containerRef.current;
    if (!isReady || !api || !container) return;

    api.initialize({
      client_id: clientId,
      ux_mode: "popup",
      cancel_on_tap_outside: true,
      callback: (response) => {
        const handlers = handlersRef.current;
        handlers
          .signIn(response.credential)
          .then(handlers.onSignedIn)
          .catch(handlers.onError);
      },
    });

    const width = Math.round(container.getBoundingClientRect().width);
    container.replaceChildren();
    api.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      logo_alignment: "center",
      width: Math.min(MAX_WIDTH, Math.max(200, width || 320)),
      locale,
    });
  }, [isReady, clientId, locale]);

  return (
    <div className="relative flex min-h-12 w-full justify-center">
      <Script
        src={GSI_SRC}
        strategy="afterInteractive"
        onReady={() => setIsReady(true)}
      />
      <div
        ref={containerRef}
        className="flex w-full max-w-[400px] justify-center"
      />
      {googleLogin.isPending ? (
        <div className="absolute inset-0 grid place-items-center rounded-full bg-slip/80">
          <Spinner size="sm" color="current" className="text-ink-green" />
        </div>
      ) : null}
    </div>
  );
}
