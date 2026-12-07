"use client";

import type { Context, JSX, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

export interface LoginPresentationOptions {
  hideSignUp: boolean;
}

const DEFAULT_LOGIN_PRESENTATION: LoginPresentationOptions = {
  hideSignUp: false,
};

declare global {
  var __vibeLoginPresentationContext:
    | Context<LoginPresentationOptions>
    | undefined;
}

// HMR-stable context (same pattern as LoggerContext): mixed exports in dev
// keep one context identity across Fast Refresh re-evaluations.
const LoginPresentationContext: Context<LoginPresentationOptions> =
  (globalThis.__vibeLoginPresentationContext ??=
    createContext<LoginPresentationOptions>(DEFAULT_LOGIN_PRESENTATION));

export function LoginPresentationProvider({
  hideSignUp,
  children,
}: {
  hideSignUp: boolean;
  children: ReactNode;
}): JSX.Element {
  const value = useMemo(() => ({ hideSignUp }), [hideSignUp]);
  return (
    <LoginPresentationContext.Provider value={value}>
      {children}
    </LoginPresentationContext.Provider>
  );
}

export function useLoginPresentation(): LoginPresentationOptions {
  return useContext(LoginPresentationContext);
}
