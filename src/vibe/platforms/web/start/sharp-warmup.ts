import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { startStartupPhase } from "./startup-phases";

/**
 * Prime `sharp` and its native libvips addon before the proxy admits traffic.
 * Every runtime caller loads `sharp` dynamically (`await import("sharp")`);
 * without boot warmup, the first vision/image/video job after a deploy runs
 * synchronous `dlopen` + `@img/colour` + `semver` evaluation on the main event
 * loop, stalling HTTP and WS by ~110 ms (prod [EventLoop] 2kUJ_y6gGsGEaGsz).
 */
export async function warmSharp(
  beginPhase: (label: string) => () => void = startStartupPhase,
): Promise<void> {
  const endPhase = beginPhase("sharp-import");
  try {
    await import("sharp");
  } finally {
    endPhase();
  }
  await yieldToEventLoop();
}
