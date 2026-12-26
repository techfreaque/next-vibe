import "server-only";

import { hostname } from "node:os";

import { realtimeEnv } from "../realtime/server/env";
import { loggerEnv } from "./env";

/**
 * The machine named in host CPU steal warnings. The nodes of an HA pair can
 * share one app env file, so HOST_BOX_LABEL can name the wrong machine:
 * 2026-12-20..25 the second node filed 106 steal pauses under the first one's
 * label. HA_NODE is set per node and wins.
 */
export function hostBoxLabel(
  node: string | undefined = realtimeEnv.HA_NODE,
  label: string | undefined = loggerEnv.HOST_BOX_LABEL,
): string {
  return node?.toUpperCase() ?? label ?? hostname();
}
