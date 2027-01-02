"use client";

import { Div } from "next-vibe/ui/components/div";
import { type JSX, type ReactNode, useState } from "react";

import { useHydrating } from "./use-hydrating";
import { RootWidgetSuspenseContext } from "./widget-suspense";

/** One object: React compares it by identity and leaves the HTML alone. */
const WHAT_THE_SERVER_DREW = { __html: "" };

/**
 * Content whose code the browser loads later than the page: the server draws
 * it, and the browser keeps that HTML, unread, until `ready`. Mounted later
 * than the page, it shows nothing before `ready`.
 *
 * `HydrationHold` holds back everything around a widget until its code is in.
 * Here the page around it has to come alive first, and a suspended boundary in
 * a page that re-renders loses its HTML to the fallback.
 */
export function ServerDrawn({
  ready,
  children,
}: {
  /** In the browser: everything inside can be drawn in one go. */
  ready: boolean;
  /** Drawn by the server whatever `ready` says: it can wait with `use()`. */
  children: ReactNode;
}): JSX.Element | null {
  const hydrating = useHydrating();
  const [fromServer] = useState(hydrating);

  if (hydrating && typeof window === "undefined") {
    return (
      <Div>
        {/* A large page sends the content of a boundary after the page, so
            inside there is none: text and content arrive together. */}
        <RootWidgetSuspenseContext.Provider value="all">
          {children}
        </RootWidgetSuspenseContext.Provider>
      </Div>
    );
  }
  if (hydrating || (fromServer && !ready)) {
    return (
      <Div
        key="server"
        suppressHydrationWarning
        dangerouslySetInnerHTML={WHAT_THE_SERVER_DREW}
      />
    );
  }
  return ready ? <Div key="live">{children}</Div> : null;
}
