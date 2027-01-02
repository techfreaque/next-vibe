"use client";

import {
  createContext,
  type JSX,
  type ReactNode,
  Suspense,
  useContext,
} from "react";

/** Tool templates cover the root widget. Approval panels cover every detail. */
export const RootWidgetSuspenseContext = createContext<boolean | "all">(false);

/** A boundary of its own, unless the one around covers every detail. */
export function DetailSuspense({
  fallback,
  children,
}: {
  fallback: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return useContext(RootWidgetSuspenseContext) === "all" ? (
    <>{children}</>
  ) : (
    <Suspense fallback={fallback}>{children}</Suspense>
  );
}
