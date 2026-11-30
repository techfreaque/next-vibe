// oxlint-disable nextjs/no-head-element
import { HeadContent } from "@tanstack/react-router";
import type { JSX, ReactNode } from "react";

import { RENDER_LOOP_MONITOR_SCRIPT } from "../../../logger/render-loop-monitor";
import { Script } from "./script";

export interface HeadProps {
  children: ReactNode;
}

export function Head({ children }: HeadProps): JSX.Element {
  return (
    <head>
      {/* Before React DOM and React Refresh load: React reads the DevTools
          hook at startup, React Refresh wraps an existing hook. */}
      <Script
        dangerouslySetInnerHTML={{ __html: RENDER_LOOP_MONITOR_SCRIPT }}
      />
      {import.meta.env?.DEV && (
        <>
          {/* Synchronous placeholder so $RefreshReg$/$RefreshSig$ exist before
              any module scripts execute. Without this, the first page load after
              server start races: component modules can run before the async
              /@react-refresh import resolves, hitting "can't detect preamble". */}
          <Script
            dangerouslySetInnerHTML={{
              __html: `window.$RefreshReg$ = () => {};window.$RefreshSig$ = () => (type) => type;`,
            }}
          />
          <Script
            type="module"
            dangerouslySetInnerHTML={{
              __html: [
                `import "/@vite/client";`,
                `import { injectIntoGlobalHook } from "/@react-refresh";`,
                `injectIntoGlobalHook(window);`,
                `window.$RefreshReg$ = () => {};`,
                `window.$RefreshSig$ = () => (type) => type;`,
              ].join("\n"),
            }}
          />
        </>
      )}
      <HeadContent />
      {children}
    </head>
  );
}
