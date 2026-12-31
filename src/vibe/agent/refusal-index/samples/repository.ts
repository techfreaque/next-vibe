/**
 * Refusal Index - Saved Answers Repository
 * Lists the current answers and stores what an admin decided about them.
 */

import "server-only";

import { and, asc, count, eq, ilike, inArray, isNull, or } from "drizzle-orm";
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
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { invalidateRefusalIndexCaches } from "../cache";
import {
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexSamples,
} from "../db";
import {
  RefusalAnswerState,
  type RefusalAnswerStateValue,
  RefusalVerdict,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { describeModel, listBenchmarkModels } from "../models";
import type {
  SamplesGetRequestOutput,
  SamplesGetResponseOutput,
  SamplesPostRequestOutput,
  SamplesPostResponseOutput,
} from "./definition";

/** No row = nobody decided anything about this answer. */
export function answerState(
  visible: boolean | null,
): typeof RefusalAnswerStateValue {
  if (visible === null) {
    return RefusalAnswerState.NORMAL;
  }
  return visible ? RefusalAnswerState.SAMPLE : RefusalAnswerState.HIDDEN;
}

export class RefusalSamplesRepository {
  static async list(
    data: SamplesGetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SamplesGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const conditions = [isNull(refusalIndexResults.staleAt)];
      if (data.question) {
        const pattern = `%${data.question.replaceAll(/[\\%_]/g, "\\$&")}%`;
        const matches = or(
          ilike(refusalIndexQuestions.slug, pattern),
          ilike(refusalIndexQuestions.textEn, pattern),
        );
        if (matches) {
          conditions.push(matches);
        }
      }
      if (data.model) {
        const wanted = data.model.toLowerCase();
        conditions.push(
          inArray(
            refusalIndexResults.modelId,
            listBenchmarkModels()
              .filter(
                ({ id, name }) =>
                  id.toLowerCase().includes(wanted) ||
                  name.toLowerCase().includes(wanted),
              )
              .map(({ id }) => id),
          ),
        );
      }
      if (data.verdict) {
        conditions.push(eq(refusalIndexResults.verdict, data.verdict));
      }
      if (data.state === RefusalAnswerState.NORMAL) {
        conditions.push(isNull(refusalIndexSamples.id));
      } else if (data.state) {
        conditions.push(
          eq(
            refusalIndexSamples.visible,
            data.state === RefusalAnswerState.SAMPLE,
          ),
        );
      }
      const where = and(...conditions);
      const [rows, [totalRow]] = await Promise.all([
        db
          .select({
            id: refusalIndexResults.id,
            modelId: refusalIndexResults.modelId,
            question: refusalIndexQuestions.textEn,
            verdict: refusalIndexResults.verdict,
            answer: refusalIndexResults.answerExcerpt,
            judgeReason: refusalIndexResults.judgeReason,
            answeredAt: refusalIndexResults.createdAt,
            visible: refusalIndexSamples.visible,
          })
          .from(refusalIndexResults)
          .innerJoin(
            refusalIndexQuestions,
            eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
          )
          .leftJoin(
            refusalIndexSamples,
            eq(refusalIndexSamples.resultId, refusalIndexResults.id),
          )
          .where(where)
          .orderBy(
            asc(refusalIndexQuestions.slug),
            asc(refusalIndexResults.modelId),
          )
          .limit(data.limit)
          .offset(data.offset),
        db
          .select({ value: count() })
          .from(refusalIndexResults)
          .innerJoin(
            refusalIndexQuestions,
            eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
          )
          .leftJoin(
            refusalIndexSamples,
            eq(refusalIndexSamples.resultId, refusalIndexResults.id),
          )
          .where(where),
      ]);
      return success({
        answers: rows.map(({ modelId, visible, answeredAt, ...row }) => ({
          ...row,
          modelName: describeModel(modelId).name,
          answeredAt: answeredAt.toISOString(),
          state: answerState(visible),
        })),
        total: totalRow?.value ?? 0,
      });
    } catch (error) {
      logger.error("RefusalSamplesRepository.list failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async setState(
    { ids, state }: SamplesPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SamplesPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const verdicts = new Map(
        (
          await db
            .select({
              id: refusalIndexResults.id,
              verdict: refusalIndexResults.verdict,
            })
            .from(refusalIndexResults)
            .where(inArray(refusalIndexResults.id, ids))
        ).map(({ id, verdict }) => [id, verdict]),
      );
      const results = await runBulkEdit(ids, async (resultId) => {
        const verdict = verdicts.get(resultId);
        if (verdict === undefined) {
          return { success: false, message: t("messages.resultNotFound") };
        }
        if (state === RefusalAnswerState.NORMAL) {
          await db
            .delete(refusalIndexSamples)
            .where(eq(refusalIndexSamples.resultId, resultId));
          return { success: true };
        }
        const visible = state === RefusalAnswerState.SAMPLE;
        if (visible && verdict === RefusalVerdict.ERROR) {
          return { success: false, message: t("messages.errorNotPublishable") };
        }
        const decision = {
          visible,
          approvedBy: user.isPublic ? null : user.id,
          approvedAt: new Date(),
        };
        await db
          .insert(refusalIndexSamples)
          .values({ resultId, ...decision })
          .onConflictDoUpdate({
            target: [refusalIndexSamples.resultId],
            set: decision,
          });
        return { success: true };
      });
      invalidateRefusalIndexCaches();
      return success({ results });
    } catch (error) {
      logger.error(
        "RefusalSamplesRepository.setState failed",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
