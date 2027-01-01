/**
 * One case per automated signup wave, in place of a signup alert for each of
 * its accounts (@/leads/growth/conversion-mail/email.tsx).
 */

import "server-only";

import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { AlertCasesRepository } from "@/messenger/alert-cases/repository";

import type { SignupAlertFacts } from "../alert/facts";

export interface FoundWave {
  wave: string;
  label: string;
  accounts: number;
}

/** @returns false when the case was not stored, so the next run tries again */
export async function raiseWaveAlert(
  { wave, label, accounts }: FoundWave,
  logger: EndpointLogger,
): Promise<boolean> {
  const facts: SignupAlertFacts = { about: "wave", wave, label, accounts };
  try {
    await AlertCasesRepository.raise(
      {
        kind: AlertKind.SIGNUPS,
        key: wave,
        severity: 1,
        causes: [wave],
        facts,
      },
      logger,
    );
    return true;
  } catch (error) {
    logger.error("Signup wave alert failed", parseError(error));
    return false;
  }
}
