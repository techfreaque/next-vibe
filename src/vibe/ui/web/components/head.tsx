import type { JSX, ReactNode } from "react";

import { RENDER_LOOP_MONITOR_SCRIPT } from "../../../logger/render-loop-monitor";

export interface HeadProps {
  children: ReactNode;
}

// Mirrors next-themes' inline script (attribute="class", storageKey="theme_v2",
// defaultTheme="dark", enableSystem=true). Must run before any stylesheet
// so the correct dark/light class is on <html> before first paint. "system"
// resolves through prefers-color-scheme.
// The theme_v2 cookie (what the server rendered) wins over localStorage: it is
// copied there first. The layout's "theme-sync" <Script> does the same, but
// next/script runs it only after hydration, so a stale stored theme won here
// while the TanStack build (inline script) showed the cookie's theme.
const THEME_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)theme_v2=(light|dark|system)/);if(m)localStorage.setItem("theme_v2",m[1]);var t=localStorage.getItem("theme_v2");if(t==="system"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}else if(t!=="light"&&t!=="dark"){t="dark";}var d=document.documentElement;d.classList.remove("light","dark");d.classList.add(t);d.style.colorScheme=t;}catch(e){}})()`;

/**
 * Platform-agnostic Head wrapper component (Web implementation)
 * Wraps HTML <head> tag with platform-agnostic interface
 */
export function Head({ children }: HeadProps): JSX.Element {
  return (
    <head>
      <script
        dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
        suppressHydrationWarning
      />
      {/* Before React DOM loads: it reads the DevTools hook at startup. */}
      <script
        dangerouslySetInnerHTML={{ __html: RENDER_LOOP_MONITOR_SCRIPT }}
        suppressHydrationWarning
      />
      {children}
    </head>
  );
}
