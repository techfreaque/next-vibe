"use client";

import type { JSX, ReactNode } from "react";

import { ViewerTimeZoneContext } from "./viewer-time-zone";

export function ViewerTimeZoneProvider({
  timeZone,
  children,
}: {
  timeZone: string | null;
  children: ReactNode;
}): JSX.Element {
  return (
    <ViewerTimeZoneContext.Provider value={timeZone}>
      {children}
    </ViewerTimeZoneContext.Provider>
  );
}
