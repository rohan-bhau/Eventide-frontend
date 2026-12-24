"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { env } from "@/config/env";
import { getApiErrorMessage } from "@/lib/apiError";
import { useGoogleLoginMutation } from "@/store/api/authApi";
import type { AuthUser } from "@/types/api";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (res: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

// Keep GSI initialized once per browser session and route callbacks to the active mount.
let isGsiInitialized = false;
let activeCredentialHandler: ((credential: string | undefined) => void) | null = null;

export interface GoogleSignInButtonProps {
  mode: "signin" | "signup";
  onSuccess: (user: AuthUser) => void;
  onError: (message: string) => void;
}

export function GoogleSignInButton({
  mode,
  onSuccess,
  onError,
}: GoogleSignInButtonProps): ReactNode {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onSuccess, onError });
  callbacksRef.current = { onSuccess, onError };

  const [googleLogin, { isLoading }] = useGoogleLoginMutation();

  useEffect(() => {
    activeCredentialHandler = async (credential) => {
      if (!credential) {
        callbacksRef.current.onError("Google sign-in failed. Please try again.");
        return;
      }
      try {
        const result = await googleLogin({ idToken: credential }).unwrap();
        callbacksRef.current.onSuccess(result.data.user);
      } catch (err) {
        callbacksRef.current.onError(
          getApiErrorMessage(err, "Google sign-in failed.")
        );
      }
    };

    return () => {
      activeCredentialHandler = null;
    };
  }, [googleLogin]);

  const renderGoogleButton = useCallback(() => {
    const gsi = window.google?.accounts?.id;
    const container = containerRef.current;
    if (!gsi || !container) return;

    if (!isGsiInitialized) {
      gsi.initialize({
        client_id: env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: (response) => {
          activeCredentialHandler?.(response.credential);
        },
      });
      isGsiInitialized = true;
    }

    container.innerHTML = "";
    gsi.renderButton(container, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: mode === "signup" ? "signup_with" : "continue_with",
      width: Math.min(container.offsetWidth || 356, 360),
    });
  }, [mode]);

  useEffect(() => {
    renderGoogleButton();
  }, [renderGoogleButton]);

  return (
    <div className="space-y-4">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={renderGoogleButton}
      />

      <div className={isLoading ? "pointer-events-none opacity-60" : undefined}>
        <div
          ref={containerRef}
          className="flex min-h-[42px] w-full items-center justify-center"
        />
      </div>

      <div className="relative flex items-center py-0.5">
        <div className="flex-1 border-t border-border-default" />
        <span className="px-3 text-xs font-medium text-ink-muted">
          or continue with email
        </span>
        <div className="flex-1 border-t border-border-default" />
      </div>
    </div>
  );
}
