"use client";

import type { Context, JSX, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

import type signupEndpoints from "../signup/definition";
import type loginEndpoints from "./definition";

/** How a site shows the shared sign-in and sign-up forms. */
export interface LoginPresentationOptions {
  hideSignUp: boolean;
  /** Replaces the sentence below the heading. */
  intro?: string;
  /** The shared endpoints with the texts and the form of this site. */
  endpoints?: {
    login: typeof loginEndpoints;
    signup: typeof signupEndpoints;
  };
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

/** What is not given here comes from the provider around this one. */
export function LoginPresentationProvider({
  children,
  ...given
}: Partial<LoginPresentationOptions> & { children: ReactNode }): JSX.Element {
  const outer = useContext(LoginPresentationContext);
  const {
    hideSignUp = outer.hideSignUp,
    intro = outer.intro,
    endpoints = outer.endpoints,
  } = given;
  const value = useMemo(
    () => ({ hideSignUp, intro, endpoints }),
    [hideSignUp, intro, endpoints],
  );
  return (
    <LoginPresentationContext.Provider value={value}>
      {children}
    </LoginPresentationContext.Provider>
  );
}

export function useLoginPresentation(): LoginPresentationOptions {
  return useContext(LoginPresentationContext);
}
