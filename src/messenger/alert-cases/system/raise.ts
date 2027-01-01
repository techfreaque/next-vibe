import "server-only";

import type { SystemAlertSignal } from "next-vibe/logger/error-monitor/alert/facts";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AlertKind } from "../enum";
import { AlertCasesRepository } from "../repository";

/** One case for something the running system found about itself. */
export async function raiseSystemAlert(
  signal: SystemAlertSignal,
  logger: EndpointLogger,
  now: Date,
): Promise<void> {
  await AlertCasesRepository.raise(
    { kind: AlertKind.SYSTEM, ...signal },
    logger,
    now,
  );
}
