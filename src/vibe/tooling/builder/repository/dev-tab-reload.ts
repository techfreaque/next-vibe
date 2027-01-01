/**
 * Every reload of a dev tab, for the server log. The leaving page writes the
 * reason into its entry of the browser's history, the page that follows reports
 * it: that also covers a reload caused by a server that went away, by the app
 * or by the person.
 */

import { z } from "zod";

export const TAB_RELOAD_EVENT = "vibe:tab-reload";

export const tabReloadSchema = z.object({
  path: z.string().max(500),
  reason: z.string().max(4000),
});
export type TabReload = z.infer<typeof tabReloadSchema>;

declare module "vite/types/customEvent.d.ts" {
  interface CustomEventMap {
    [TAB_RELOAD_EVENT]: TabReload;
  }
}

/** What an import chain in the log looks like. */
export function describeChain(chain: string[]): string {
  const [changed = "", ...importers] = chain.map((path) =>
    path.replace(/^\//, ""),
  );
  return `${changed} changed and nothing this tab loaded replaces it${importers.length > 0 ? `, chain: ${[changed, ...importers].join(" → ")}` : ""}`;
}

/** The code that asked for a reload without giving a reason. */
export function describeCaller(
  stack: string | undefined,
  origin: string,
): string {
  const callers = (stack ?? "")
    .split("\n")
    .filter(
      (line) => line.includes(origin) && !line.includes("dev-tab-updates"),
    )
    .slice(0, 6)
    .map((line) =>
      line
        .trim()
        .replace(/^at /, "")
        .replaceAll(origin, "")
        .replaceAll(/\?[^:)]*/g, ""),
    );
  return callers.length > 0
    ? `asked for by ${callers.join(" ← ")}`
    : "by the person at the browser or a browser tool";
}
