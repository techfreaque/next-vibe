import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  loadPinnedRules,
  PINNED_RULES_FILE_CHARS,
  PINNED_RULES_TOTAL_CHARS,
} from "../_shared/pinned-rules";
import { scopedTranslation as cortexTranslation } from "../i18n";
import { cortexRuleRecords } from "./db";
import type { CortexRulesResponseOutput } from "./definition";
import type { CortexRulesT } from "./i18n";
import { toCarriedRules } from "./record";

export class CortexRulesRepository {
  /**
   * The rules of one chat as its last request carried them. Only the caller's
   * own record: in a shared chat everyone's requests carry their own rules.
   */
  static async activeRules({
    userId,
    threadId,
    locale,
    logger,
    t,
  }: {
    userId: string;
    threadId: string | undefined;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: CortexRulesT;
  }): Promise<ResponseType<CortexRulesResponseOutput>> {
    try {
      const [next, [record]] = await Promise.all([
        loadPinnedRules(userId).then(toCarriedRules),
        threadId
          ? db
              .select({
                rules: cortexRuleRecords.rules,
                createdAt: cortexRuleRecords.createdAt,
              })
              .from(cortexRuleRecords)
              .where(
                and(
                  eq(cortexRuleRecords.threadId, threadId),
                  eq(cortexRuleRecords.userId, userId),
                ),
              )
              .orderBy(desc(cortexRuleRecords.createdAt))
              .limit(1)
          : [],
      ]);
      const { t: tCortex } = cortexTranslation.scopedT(locale);
      const nextAt = new Map(next.map((rule) => [rule.path, rule]));
      const rules = (record?.rules ?? next).map((rule) => {
        const params = {
          chars: rule.chars,
          fileLimit: PINNED_RULES_FILE_CHARS,
          totalLimit: PINNED_RULES_TOTAL_CHARS,
          from: rule.notLoadedFromLine ?? 0,
          to: rule.totalLines,
        };
        return {
          path: rule.path,
          fits: rule.notLoadedFromLine === null,
          chars: rule.chars,
          changed: nextAt.get(rule.path)?.version !== rule.version,
          ...(rule.notLoadedFromLine !== null && {
            note: rule.cutByTotal
              ? tCortex("pin.cutByTotal", params)
              : tCortex("pin.cutByFile", params),
          }),
        };
      });
      const changed =
        record !== undefined &&
        (rules.some((rule) => rule.changed) || rules.length !== next.length);
      return success({
        fromRecord: record !== undefined,
        recordedAt: record?.createdAt ?? null,
        changed,
        note: changed
          ? t("get.state.changed")
          : rules.length === 0
            ? t("get.state.none")
            : record
              ? t("get.state.sent")
              : threadId
                ? t("get.state.next")
                : t("get.state.upcoming"),
        rules,
      });
    } catch (error) {
      logger.error("Failed to load the active Cortex rules", {
        threadId,
        error: parseError(error),
      });
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
