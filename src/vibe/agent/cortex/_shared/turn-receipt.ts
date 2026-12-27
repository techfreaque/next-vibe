import "server-only";

/**
 * The line under an answer: what the chat has read, what this turn changed and
 * how many rules it carried. Counts only: a shared chat shows no paths.
 */
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { MessageMetadata } from "../../chat/db";
import { cortexCoverage } from "./read-ledger";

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
