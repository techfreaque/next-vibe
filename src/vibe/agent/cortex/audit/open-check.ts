import "server-only";

/**
 * The check of many files a chat has not finished, named to the model before
 * each step: a check goes on after a compact, a resume or a new turn. What was
 * read, checked and changed stands in the results of the calls themselves.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";

import { CORTEX_AUDIT_ALIAS } from "../constants";
import { checkState, latestCheck } from "./state";

export async function renderOpenCheck({
  context,
  user,
  locale,
}: {
  context: ToolExecutionContext;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
}): Promise<string | null> {
  const { threadId, cortexLedger } = context;
  const row = threadId
    ? await latestCheck(db, { userId: user.id, threadId })
    : undefined;
  if (!row || row.closedAt) {
    return null;
  }
  const { open } = await checkState(row, user, locale);
  if (open.length === 0) {
    return null;
  }
  const state = `The check of ${row.folder} is not finished.`;
  const call = `\`${CORTEX_AUDIT_ALIAS}\` with ${JSON.stringify({ path: row.folder })}`;
  return cortexLedger?.check?.id === row.id
    ? `${state} Go on with ${call} until no file is open. If you have to stop earlier, say how many files its last result left open.`
    : `${state} When the user wants to go on with it, call ${call}: it hands you the next files.`;
}
