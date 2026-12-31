import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { TEMP_DIR } from "../../working-paths";

/**
 * Whether this node's public proxy is open, i.e. whether the renderer is
 * taking traffic. `vibe start` removes the marker at boot and writes it once
 * the proxy has opened after the renderer warm-up; a renderer restarted by
 * self-heal under an open proxy therefore counts as taking traffic.
 *
 * The renderer reads it only when it records an event-loop stall: a stall
 * before admission is boot work (warning), after admission it held requests
 * (error). Prod 12-11 r1211l: the 15-20 s boot stalls were logged as
 * "while taking traffic" although no request had been admitted.
 */
export const RENDERER_ADMITTED_FILE = join(TEMP_DIR, "renderer-admitted");

export function markRendererAdmitted(
  admitted: boolean,
  file: string = RENDERER_ADMITTED_FILE,
): void {
  if (admitted) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `${String(Date.now())}\n`);
  } else {
    rmSync(file, { force: true });
  }
}

export function isRendererAdmitted(
  file: string = RENDERER_ADMITTED_FILE,
): boolean {
  return existsSync(file);
}
