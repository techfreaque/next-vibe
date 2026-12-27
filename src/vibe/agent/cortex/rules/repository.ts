import "server-only";

import { and, desc, eq, inArray } from "drizzle-orm";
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
import { cortexNodes } from "../db";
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
      const [loaded, [record]] = await Promise.all([
        loadPinnedRules(userId),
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
      const next = toCarriedRules(loaded);
      const { t: tCortex } = cortexTranslation.scopedT(locale);
      const hashNow = new Map(next.map((rule) => [rule.id, rule.hash]));
      const carried = record?.rules ?? next;
      // The record holds ids. A deleted file keeps its row, but not its text.
      const nodes =
        carried.length > 0
          ? await db
              .select({ id: cortexNodes.id, path: cortexNodes.path })
              .from(cortexNodes)
              .where(
                and(
                  eq(cortexNodes.userId, userId),
                  inArray(
                    cortexNodes.id,
                    carried.map(({ id }) => id),
                  ),
                ),
              )
          : [];
      const pathOf = new Map(nodes.map(({ id, path }) => [id, path]));
      const rules = carried.flatMap((rule) => {
        const path = pathOf.get(rule.id);
        if (path === undefined) {
          return [];
        }
        const params = {
          chars: rule.chars,
          fileLimit: PINNED_RULES_FILE_CHARS,
          totalLimit: PINNED_RULES_TOTAL_CHARS,
          from: rule.notLoadedFromLine ?? 0,
          to: rule.totalLines,
        };
        return [
          {
            path,
            fits: rule.notLoadedFromLine === null,
            chars: rule.chars,
            changed: hashNow.get(rule.id) !== rule.hash,
            ...(rule.notLoadedFromLine !== null && {
              note: rule.cutByTotal
                ? tCortex("pin.cutByTotal", params)
                : tCortex("pin.cutByFile", params),
            }),
          },
        ];
      });
      const changed =
        record !== undefined &&
        (rules.some((rule) => rule.changed) || carried.length !== next.length);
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
