import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import { setImmediate as waitForImmediate } from "node:timers/promises";

/** Prime the Bun renderer's separate dependencies before React Email renders. */
export async function warmEmailRenderer(
  distribution: "production" | "development",
  beginPhase: (label: string) => () => void,
): Promise<void> {
  const resolveAppModule = createRequire(import.meta.url);
  const emailRequire = createRequire(
    resolveAppModule.resolve("@react-email/render"),
  );
  const entry = emailRequire.resolve("react-dom/server");
  if (basename(entry) === "server.bun.js") {
    // Both builds are loaded synchronously by server.bun.js. Resolve them
    // from React Email's own dependency and yield between them.
    for (const step of [
      "react-dom-server.bun",
      "react-dom-server-legacy.browser",
    ]) {
      const path = join(dirname(entry), "cjs", `${step}.${distribution}.js`);
      if (!existsSync(path)) {
        continue;
      }
      const endPhase = beginPhase(`startup-email-renderer:${step}`);
      try {
        emailRequire(path);
      } finally {
        endPhase();
      }
      await waitForImmediate();
    }
  }

  const endPhase = beginPhase("startup-email-renderer:render");
  try {
    const [{ render }, { createElement }] = await Promise.all([
      import("@react-email/render"),
      import("react"),
    ]);
    await render(createElement("div"));
  } finally {
    endPhase();
  }
}
