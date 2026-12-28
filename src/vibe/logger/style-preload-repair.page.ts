/** The page of style-preload-repair.e2e.test.ts: our listeners, rows kept. */
import { getDocumentBody } from "next-vibe/ui/lib/dom";

import { installGlobalErrorListeners } from "./global-error-listeners";
import type { EndpointLogger } from "./types";

const rows: string[] = [];
const keep =
  (level: string) =>
  (message: string): void => {
    rows.push(`${level}: ${message}`);
    getDocumentBody().dataset["rows"] = JSON.stringify(rows);
  };
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  vibe: () => undefined,
  info: keep("info"),
  warn: keep("warn"),
  error: keep("error"),
};
installGlobalErrorListeners(logger);
