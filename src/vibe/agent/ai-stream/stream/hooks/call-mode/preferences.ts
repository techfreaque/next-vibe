import type { EndpointLogger } from "next-vibe/logger/types";
import { getLocalItem, setLocalItem } from "next-vibe/ui/lib/storage";

import type { CallListenMode } from "./mic-engine";

const LISTEN_MODE_STORAGE_KEY = "chat-call-listen-mode";

export function getCallListenMode(logger: EndpointLogger): CallListenMode {
  return getLocalItem(LISTEN_MODE_STORAGE_KEY, logger) === "ptt"
    ? "ptt"
    : "vad";
}

export function saveCallListenMode(
  mode: CallListenMode,
  logger: EndpointLogger,
): void {
  setLocalItem(LISTEN_MODE_STORAGE_KEY, mode, logger);
}
