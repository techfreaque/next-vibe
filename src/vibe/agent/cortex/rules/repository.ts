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

import { pinNote } from "../_shared/pin-note";
import { loadPinnedRules, ruleDetail } from "../_shared/pinned-rules";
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
    answerRecord,
    locale,
    logger,
    t,
  }: {
    userId: string;
    threadId: string | undefined;
    answerRecord?: string;
    locale: CountryLanguage;
    logger: EndpointLogger;
    t: CortexRulesT;
  }): Promise<ResponseType<CortexRulesResponseOutput>> {
    try {
      if (answerRecord === "none") {
        return success({
          fromRecord: true,
          recordedAt: null,
          changed: false,
          note: t("get.state.none"),
          rules: [],
        });
      }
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
                  answerRecord
                    ? eq(cortexRuleRecords.id, answerRecord)
                    : undefined,
                ),
              )
              .orderBy(desc(cortexRuleRecords.createdAt))
              .limit(1)
          : [],
      ]);
      if (answerRecord && !record) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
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
        const pinDetail = ruleDetail(rule);
        return [
          {
            path,
            fits: rule.notLoadedFromLine === null,
            chars: rule.chars,
            changed: hashNow.get(rule.id) !== rule.hash,
            ...(rule.notLoadedFromLine !== null && {
              note: pinNote(tCortex, pinDetail),
              pinDetail,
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
