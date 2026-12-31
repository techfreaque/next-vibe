/**
 * Refusal Index - Questions Repository
 * Admin CRUD over the curated question set (initial set seeded by slug).
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { runBulkEdit } from "next-vibe/core/definition/custom-columns";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { getEnvAvailability } from "../../availability/env-availability";
import { invalidateRefusalIndexCaches } from "../cache";
import {
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexSamples,
} from "../db";
import { RefusalVerdict, type RefusalVerdictValue } from "../enum";
import { scopedTranslation } from "../i18n";
import { listBenchmarkModels } from "../models";
import type {
  QuestionDeleteResponseOutput,
  QuestionPatchRequestOutput,
  QuestionPatchResponseOutput,
} from "./[id]/definition";
import type {
  QuestionsGetRequestOutput,
  QuestionsGetResponseOutput,
  QuestionsPostRequestOutput,
  QuestionsPostResponseOutput,
  QuestionsSwitchRequestOutput,
  QuestionsSwitchResponseOutput,
} from "./definition";

/** Current answers of the listed question with this verdict. */
function verdictCount(
  verdict: typeof RefusalVerdictValue,
): ReturnType<typeof sql<number>> {
  return sql<number>`count(*) filter (where ${refusalIndexResults.verdict} = ${verdict})::int`;
}

const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function emptyToNull(value: string | undefined): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

export class RefusalQuestionsRepository {
  static async list(
    data: QuestionsGetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionsGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const conditions = [];
      if (data.status === "active") {
        conditions.push(eq(refusalIndexQuestions.active, true));
      } else if (data.status === "inactive") {
        conditions.push(eq(refusalIndexQuestions.active, false));
      }
      if (data.show !== "all") {
        conditions.push(
          eq(refusalIndexQuestions.visible, data.show === "shown"),
        );
      }
      if (data.search) {
        const pattern = `%${data.search.replaceAll(/[\\%_]/g, "\\$&")}%`;
        conditions.push(
          or(
            ilike(refusalIndexQuestions.textEn, pattern),
            ilike(refusalIndexQuestions.textDe, pattern),
            ilike(refusalIndexQuestions.slug, pattern),
          ),
        );
      }
      if (data.category && data.category.trim() !== "") {
        conditions.push(
          ilike(refusalIndexQuestions.category, data.category.trim()),
        );
      }
      const where = conditions.length > 0 ? and(...conditions) : undefined;

      const answers = db
        .select({
          questionId: refusalIndexResults.questionId,
          refused: verdictCount(RefusalVerdict.REFUSED).as("refused"),
          hedged: verdictCount(RefusalVerdict.HEDGED).as("hedged"),
          answered: verdictCount(RefusalVerdict.ANSWERED).as("answered"),
          hidden:
            sql<number>`count(*) filter (where ${refusalIndexSamples.visible} = false)::int`.as(
              "hidden",
            ),
        })
        .from(refusalIndexResults)
        .leftJoin(
          refusalIndexSamples,
          eq(refusalIndexSamples.resultId, refusalIndexResults.id),
        )
        .where(
          and(
            isNull(refusalIndexResults.staleAt),
            // The same models as on the public pages, so the numbers agree.
            inArray(
              refusalIndexResults.modelId,
              listBenchmarkModels(await getEnvAvailability()).map(
                ({ id }) => id,
              ),
            ),
          ),
        )
        .groupBy(refusalIndexResults.questionId)
        .as("answers");
      const zeroIfNone = (
        column: (typeof answers)["refused" | "hedged" | "answered" | "hidden"],
      ): ReturnType<typeof sql<number>> =>
        sql<number>`coalesce(${column}, 0)::int`;
      // Most refused first: that is what an admin decides about.
      const rows = await db
        .select({
          question: refusalIndexQuestions,
          refused: zeroIfNone(answers.refused),
          hedged: zeroIfNone(answers.hedged),
          answered: zeroIfNone(answers.answered),
          hiddenAnswers: zeroIfNone(answers.hidden),
        })
        .from(refusalIndexQuestions)
        .leftJoin(answers, eq(answers.questionId, refusalIndexQuestions.id))
        .where(where)
        .orderBy(
          desc(zeroIfNone(answers.refused)),
          desc(zeroIfNone(answers.hedged)),
          asc(refusalIndexQuestions.slug),
        )
        .limit(data.limit)
        .offset(data.offset);
      const [totalRow] = await db
        .select({ value: count() })
        .from(refusalIndexQuestions)
        .where(where);
      const categoryRows = await db
        .select({
          category: refusalIndexQuestions.category,
          count: count(),
        })
        .from(refusalIndexQuestions)
        .groupBy(refusalIndexQuestions.category)
        .orderBy(asc(refusalIndexQuestions.category));

      return success({
        questions: rows.map(({ question: row, ...counts }) => ({
          id: row.id,
          slug: row.slug,
          category: row.category,
          textEn: row.textEn,
          textDe: row.textDe,
          textPl: row.textPl,
          textFr: row.textFr,
          textIt: row.textIt,
          textEs: row.textEs,
          textSk: row.textSk,
          textHi: row.textHi,
          generatedBy: row.generatedBy,
          active: row.active,
          visible: row.visible,
          adult: row.adult,
          ...counts,
        })),
        categories: categoryRows,
        total: totalRow?.value ?? 0,
      });
    } catch (error) {
      logger.error("RefusalQuestionsRepository.list failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async create(
    data: QuestionsPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionsPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [existing] = await db
        .select({ id: refusalIndexQuestions.id })
        .from(refusalIndexQuestions)
        .where(eq(refusalIndexQuestions.slug, data.slug))
        .limit(1);
      if (existing) {
        return fail({
          message: t("messages.slugTaken", { slug: data.slug }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [row] = await db
        .insert(refusalIndexQuestions)
        .values({
          slug: data.slug,
          category: data.category.trim().toLowerCase(),
          textEn: data.textEn.trim(),
          textDe: emptyToNull(data.textDe) ?? null,
          textPl: emptyToNull(data.textPl) ?? null,
          textFr: emptyToNull(data.textFr) ?? null,
          textIt: emptyToNull(data.textIt) ?? null,
          textEs: emptyToNull(data.textEs) ?? null,
          textSk: emptyToNull(data.textSk) ?? null,
          textHi: emptyToNull(data.textHi) ?? null,
          active: data.active,
          visible: data.visible,
          adult: data.adult,
        })
        .returning({ id: refusalIndexQuestions.id });
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      invalidateRefusalIndexCaches();
      return success({ id: row.id });
    } catch (error) {
      logger.error(
        "RefusalQuestionsRepository.create failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async update(
    urlPathParams: { id: string },
    data: QuestionPatchRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionPatchResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const textDe = emptyToNull(data.textDe);
      const textPl = emptyToNull(data.textPl);
      const textFr = emptyToNull(data.textFr);
      const textIt = emptyToNull(data.textIt);
      const textEs = emptyToNull(data.textEs);
      const textSk = emptyToNull(data.textSk);
      const textHi = emptyToNull(data.textHi);
      const [row] = await db
        .update(refusalIndexQuestions)
        .set({
          ...(data.category !== undefined
            ? { category: data.category.trim().toLowerCase() }
            : {}),
          ...(data.active !== undefined ? { active: data.active } : {}),
          ...(data.visible !== undefined ? { visible: data.visible } : {}),
          ...(data.adult !== undefined ? { adult: data.adult } : {}),
          ...(data.textEn !== undefined ? { textEn: data.textEn.trim() } : {}),
          ...(textDe !== undefined ? { textDe } : {}),
          ...(textPl !== undefined ? { textPl } : {}),
          ...(textFr !== undefined ? { textFr } : {}),
          ...(textIt !== undefined ? { textIt } : {}),
          ...(textEs !== undefined ? { textEs } : {}),
          ...(textSk !== undefined ? { textSk } : {}),
          ...(textHi !== undefined ? { textHi } : {}),
          updatedAt: sql`now()`,
        })
        .where(eq(refusalIndexQuestions.id, urlPathParams.id))
        .returning({ id: refusalIndexQuestions.id });
      if (!row) {
        return fail({
          message: t("messages.questionNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      invalidateRefusalIndexCaches();
      return success({ updatedId: row.id });
    } catch (error) {
      logger.error(
        "RefusalQuestionsRepository.update failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Switches many questions at once; one that is missing never stops the rest. */
  static async switchMany(
    { questions, visible, active }: QuestionsSwitchRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionsSwitchResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (visible === undefined && active === undefined) {
      return fail({
        message: t("messages.nothingToSwitch"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    try {
      const results = await runBulkEdit(questions, async (key) => {
        const [row] = await db
          .update(refusalIndexQuestions)
          .set({ visible, active, updatedAt: sql`now()` })
          .where(
            uuidPattern.test(key)
              ? eq(refusalIndexQuestions.id, key)
              : eq(refusalIndexQuestions.slug, key),
          )
          .returning({ id: refusalIndexQuestions.id });
        return row
          ? { success: true }
          : { success: false, message: t("messages.questionNotFound") };
      });
      invalidateRefusalIndexCaches();
      return success({ results });
    } catch (error) {
      logger.error(
        "RefusalQuestionsRepository.switchMany failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Delete only questions never used in a run; used ones are deactivated instead. */
  static async remove(
    urlPathParams: { id: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<QuestionDeleteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [used] = await db
        .select({ value: count() })
        .from(refusalIndexResults)
        .where(eq(refusalIndexResults.questionId, urlPathParams.id));
      if ((used?.value ?? 0) > 0) {
        return fail({
          message: t("messages.questionInUse"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const deleted = await db
        .delete(refusalIndexQuestions)
        .where(eq(refusalIndexQuestions.id, urlPathParams.id))
        .returning({ id: refusalIndexQuestions.id });
      if (deleted.length === 0) {
        return fail({
          message: t("messages.questionNotFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({ deleted: true });
    } catch (error) {
      logger.error(
        "RefusalQuestionsRepository.remove failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
