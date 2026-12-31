"use client";

import type { JSX, ReactNode } from "react";

import { LoginPresentationProvider } from "@/user/public/login/presentation-context";

import { accountEndpoints } from "./endpoints";

/** Endpoints hold functions, so only a client component can hand them on. */
export function AccountPresentation({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <LoginPresentationProvider endpoints={accountEndpoints}>
      {children}
    </LoginPresentationProvider>
  );
}
