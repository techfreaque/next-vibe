import "server-only";

/**
 * What an AI turn read, changed and checked, as the platform counted it: in
 * front of the model before it writes its answer, and under the answer for the
 * user.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { MessageMetadata } from "../../chat/db";
import { checkState, latestCheck } from "../audit/state";
import { CORTEX_AUDIT_ALIAS } from "../constants";
import { cortexCoverage } from "./read-ledger";

/** Changed files named in the prompt; the number gives the rest. */
const CHANGED_SHOWN = 20;

/** The check this chat has not finished, in words for the model. */
async function renderOpenCheck({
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
  const { checked, open } = await checkState(row, user, locale);
  if (open.length === 0) {
    return null;
  }
  const state = `The check of ${row.folder} is not finished: ${checked.length} of ${checked.length + open.length} files are checked.`;
  const call = `\`${CORTEX_AUDIT_ALIAS}\` with ${JSON.stringify({ path: row.folder })}`;
  return cortexLedger?.check?.id === row.id
    ? `${state} Go on with ${call} until no file is open. If you have to stop earlier, say how many files are not checked.`
    : `${state} When the user wants to go on with it, call ${call}: it hands you the next files.`;
}

/**
 * The true numbers of this run, in front of the model before it writes its
 * answer. Null until the run has read, changed or checked something.
 */
export async function renderCortexReceipt(params: {
  context: ToolExecutionContext | undefined;
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<string | null> {
  const { context, user, locale, logger } = params;
  const ledger = context?.cortexLedger;
  if (!context || !ledger) {
    return null;
  }
  const check = await renderOpenCheck({ context, user, locale }).catch(
    (error) => {
      logger.error("Open Cortex check lookup failed", parseError(error));
      return null;
    },
  );
  if (!check && ledger.files.size === 0 && ledger.changes.size === 0) {
    return null;
  }
  const coverage = await cortexCoverage({
    context,
    user,
    locale,
    logger,
    folder: "/",
    nameUnread: false,
  });
  const changed = [...ledger.changes];
  const more = changed.length - CHANGED_SHOWN;
  return [
    "**Counted by the server (not an estimate):**",
    coverage
      ? `This conversation has read ${coverage.filesRead} of ${coverage.filesTotal} files completely${coverage.filesPartlyRead ? `, ${coverage.filesPartlyRead} partly` : ""}${coverage.filesChangedSince ? `, ${coverage.filesChangedSince} changed after they were read` : ""}. Chats, uploads, searches and generated files are not counted.`
      : null,
    changed.length > 0
      ? `This turn changed ${changed.length} ${changed.length === 1 ? "file" : "files"}: ${changed.slice(0, CHANGED_SHOWN).join(", ")}${more > 0 ? ` and ${more} more` : ""}.`
      : "This turn changed no files.",
    check,
    "Use these numbers when you say what you checked or changed. Do not call files checked that were not read.",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The line under an answer: what the chat has read, what this turn changed and
 * how many rules it carried. Counts only: a shared chat shows no paths.
 */
export async function cortexTurnReceipt({
  context,
  promptContext,
  user,
  locale,
  logger,
}: {
  context: ToolExecutionContext;
  promptContext: ToolExecutionContext | undefined;
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<MessageMetadata["cortexReceipt"]> {
  const { cortexLedger: ledger, threadId } = context;
  if (
    !ledger ||
    !threadId ||
    user.isPublic ||
    (!ledger.earlier && ledger.files.size === 0 && ledger.changes.size === 0)
  ) {
    return undefined;
  }
  try {
    const [coverage, record] = await Promise.all([
      cortexCoverage({
        context,
        user,
        folder: "/",
        locale,
        logger,
        nameUnread: false,
      }),
      promptContext?.cortexRuleRecord,
    ]);
    if (!coverage || (record && record.activeCount > 0 && !record.id)) {
      return undefined;
    }
    return {
      filesRead: coverage.filesRead,
      filesTotal: coverage.filesTotal,
      filesChanged: ledger.changes.size,
      rules: record?.activeCount ?? 0,
      ruleRecordId: record?.id ?? null,
    };
  } catch (error) {
    logger.error("Cortex receipt of a turn failed", parseError(error));
    return undefined;
  }
}
