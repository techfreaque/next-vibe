import { createRequire } from "node:module";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { startStartupPhase } from "./startup-phases";

/**
 * Prime mailparser before the node serves traffic. Its cold load evaluates
 * encoding-japanese's tables and builds iconv-lite's GBK codec synchronously
 * (libmime charset.js), which stalled the first mail-bill-scan after every
 * deploy by 160-700 ms (prod [EventLoop] CusD5zUc/5UNrcYvC/GLYNoEjW).
 * Resolve each slice from the package that depends on it.
 *
 * mailparser ships separate CJS and ESM builds. The mail code loads it with
 * `import()`, which resolves the ESM build: a second module graph that
 * compiles linkify-it's patterns on first evaluation. Warming only the CJS
 * build left that for the first mail run after boot (prod [EventLoop]
 * 4b939968 12-11, 6 s after warmup: linkify-it compile under mail-parser.js).
 */
export async function warmMailParser(
  beginPhase: (label: string) => () => void = startStartupPhase,
): Promise<void> {
  const requireApp = createRequire(import.meta.url);
  const requireParser = createRequire(requireApp.resolve("mailparser"));
  const requireMime = createRequire(requireParser.resolve("libmime"));
  for (const [step, load] of [
    ["encoding-japanese", requireMime],
    ["iconv-lite", requireMime],
    ["libmime", requireParser],
    ["@zone-eu/mailsplit", requireParser],
    ["mailparser", requireApp],
  ] as const) {
    const endPhase = beginPhase(`mail-parser-import:${step}`);
    try {
      load(step);
    } finally {
      endPhase();
    }
    await yieldToEventLoop();
  }
  const endEsm = beginPhase("mail-parser-import:mailparser-esm");
  try {
    await import("mailparser");
  } finally {
    endEsm();
  }
}
