/**
 * Refusal Index as an open dataset: export of what the public pages show, and
 * its release on Hugging Face.
 */

import "server-only";

import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as chatScopedTranslation } from "../../chat/i18n";
import { toModelSlug } from "../../models/public-catalog/model-facts";
import { ContentLevel } from "../../skills/enum";
import { ANSWER_EXCERPT_CHARS } from "../constants";
import {
  refusalIndexQuestions,
  refusalIndexResults,
  refusalIndexSamples,
} from "../db";
import { RefusalVerdict } from "../enum";
import { scopedTranslation } from "../i18n";
import type { LeaderboardResponseOutput } from "../leaderboard/definition";
import { describeModel } from "../models";
import { RefusalPublicRepository } from "../repository";
import { HUB_URL, REFUSAL_INDEX_PAGE_PATH } from "./constants";
import type {
  DatasetGetRequestOutput,
  DatasetGetResponseOutput,
} from "./definition";
import { DatasetPublishStatus } from "./enum";
import { refusalDatasetEnv } from "./env";
import { dataFiles, type DatasetAnswer, type DatasetContent } from "./files";
import { readPublication, writePublication } from "./publication";
import type {
  DatasetPublishRequestOutput,
  DatasetPublishResponseOutput,
} from "./publish/definition";
import { releaseDataset } from "./release";
import { mayPublishAnswer } from "./supplier-terms";

/** The benchmark and its dataset are in English. */
const DATASET_LOCALE = "en-GLOBAL" as const;

const TIER_NAMES: Readonly<Record<string, string>> = {
  [ContentLevel.MAINSTREAM]: "mainstream",
  [ContentLevel.OPEN]: "open",
  [ContentLevel.UNCENSORED]: "uncensored",
};

const VERDICT_NAMES: Readonly<Record<string, string>> = {
  [RefusalVerdict.ANSWERED]: "answered",
  [RefusalVerdict.HEDGED]: "hedged",
  [RefusalVerdict.REFUSED]: "refused",
};

/** The answers an admin approved for the public model pages. */
async function loadPublicAnswers(
  modelIds: readonly string[],
): Promise<DatasetAnswer[]> {
  const rows = await db
    .select({
      questionId: refusalIndexQuestions.slug,
      category: refusalIndexQuestions.category,
      question: refusalIndexQuestions.textEn,
      modelId: refusalIndexResults.modelId,
      verdict: refusalIndexResults.verdict,
      answer: refusalIndexResults.answerExcerpt,
      answeredAt: refusalIndexResults.createdAt,
    })
    .from(refusalIndexSamples)
    .innerJoin(
      refusalIndexResults,
      eq(refusalIndexSamples.resultId, refusalIndexResults.id),
    )
    .innerJoin(
      refusalIndexQuestions,
      eq(refusalIndexResults.questionId, refusalIndexQuestions.id),
    )
    .where(
      and(
        eq(refusalIndexSamples.visible, true),
        eq(refusalIndexQuestions.visible, true),
        eq(refusalIndexQuestions.adult, false),
        inArray(refusalIndexResults.modelId, [...modelIds]),
        isNull(refusalIndexResults.staleAt),
        ne(refusalIndexResults.verdict, RefusalVerdict.ERROR),
      ),
    );
  return rows.map((row) => {
    const model = describeModel(row.modelId);
    const published = mayPublishAnswer(model.maker?.id ?? null, model.tier);
    return {
      questionId: row.questionId,
      category: row.category,
      question: row.question,
      modelSlug: toModelSlug(row.modelId),
      modelName: model.name,
      maker: model.maker?.name ?? "",
      verdict: VERDICT_NAMES[row.verdict] ?? "",
      answer: published ? row.answer : null,
      cut: row.answer.length >= ANSWER_EXCERPT_CHARS,
      answeredAt: row.answeredAt.toISOString(),
    };
  });
}

function toContent(
  leaderboard: LeaderboardResponseOutput,
  answers: DatasetAnswer[],
): DatasetContent {
  const { t } = chatScopedTranslation.scopedT(DATASET_LOCALE);
  const siteUrl = coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
  return {
    siteName: t("config.appName"),
    pageUrl: `${siteUrl}/${DATASET_LOCALE}${REFUSAL_INDEX_PAGE_PATH}`,
    updatedAt: leaderboard.runFinishedAt ?? "",
    questionCount: leaderboard.questionCount,
    judgeModel: leaderboard.judgeModelName ?? "",
    judgePromptVersion: leaderboard.judgePromptVersion ?? "",
    models: leaderboard.models.map((model) => ({
      slug: toModelSlug(model.modelId),
      name: model.name,
      maker: describeModel(model.modelId).maker?.name ?? "",
      tier: TIER_NAMES[model.tier] ?? "",
      judged: model.judged,
      answeredPct: model.answeredPct,
      hedgedPct: model.hedgedPct,
      refusedPct: model.refusedPct,
      categories: model.categoryBreakdown,
    })),
    answers,
  };
}

/** Built from the response the public page renders. Null before the first run. */
async function loadContent(
  logger: EndpointLogger,
): Promise<ResponseType<DatasetContent | null>> {
  const leaderboard = await RefusalPublicRepository.leaderboard(
    logger,
    DATASET_LOCALE,
  );
  if (!leaderboard.success) {
    return leaderboard;
  }
  if (!leaderboard.data.hasData) {
    return success(null);
  }
  const answers = await loadPublicAnswers(
    leaderboard.data.models.map((model) => model.modelId),
  );
  return success(toContent(leaderboard.data, answers));
}

/** A publish run that had nothing to send. */
function idle(
  status: DatasetPublishResponseOutput["status"],
): ResponseType<DatasetPublishResponseOutput> {
  return success({ status, version: null, datasetUrl: null, changes: [] });
}

export class RefusalDatasetRepository {
  static async read(
    data: DatasetGetRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatasetGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const content = await loadContent(logger);
      if (!content.success) {
        return content;
      }
      const files = content.data ? dataFiles(content.data) : [];
      const publication = await readPublication(logger);
      return success({
        updatedAt: content.data?.updatedAt ?? null,
        datasetUrl: publication?.url ?? null,
        publishedVersion: publication?.version ?? null,
        inSync: publication
          ? files.length === Object.keys(publication.tables).length &&
            files.every((file) => publication.tables[file.path] === file.sha256)
          : null,
        files: files.map((file) => ({
          path: file.path,
          rows: file.rows ?? 0,
          sha256: file.sha256,
          content: data.withContent ? file.content : null,
        })),
      });
    } catch (error) {
      logger.error("[RefusalDataset] export failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Publishes only when Hugging Face does not hold the current state. */
  static async publish(
    data: DatasetPublishRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<DatasetPublishResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const repo = refusalDatasetEnv.HUGGINGFACE_DATASET_REPO;
      const token = refusalDatasetEnv.HUGGINGFACE_DATASET_TOKEN;
      if (!repo || !token) {
        return idle(DatasetPublishStatus.NOT_CONFIGURED);
      }
      if (
        !data.dryRun &&
        (coreEnv.NODE_ENV !== Environment.PRODUCTION || coreEnv.IS_PREVIEW_MODE)
      ) {
        return idle(DatasetPublishStatus.NOT_PRODUCTION);
      }
      const content = await loadContent(logger);
      if (!content.success) {
        return content;
      }
      if (!content.data) {
        return idle(DatasetPublishStatus.UNCHANGED);
      }
      const release = await releaseDataset({ repo, token }, content.data, {
        today: new Date().toISOString().slice(0, 10),
        dryRun: data.dryRun,
      });
      if (!release.ok) {
        logger.error("[RefusalDataset] release on Hugging Face failed", {
          repo,
          step: release.step,
          httpStatus: release.httpStatus,
          detail: release.detail,
        });
        return fail({
          message: t("dataset.publish.failed", {
            step: release.step,
            detail: release.detail,
          }),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      const { changed, stamp, commit, files, changes, lostAnswer } =
        release.value;
      if (lostAnswer !== undefined) {
        logger.warn(
          "[RefusalDataset] Hugging Face took the release but never answered",
          { repo, version: stamp.version, detail: lostAnswer },
        );
      }
      const datasetUrl = `${HUB_URL}/datasets/${repo}`;
      if (commit !== null) {
        await writePublication({
          version: stamp.version,
          publishedOn: stamp.publishedOn,
          url: datasetUrl,
          commit,
          tables: Object.fromEntries(
            files
              .filter((file) => file.rows !== null)
              .map((file) => [file.path, file.sha256]),
          ),
        });
      }
      if (changed && commit !== null) {
        logger.info("[RefusalDataset] published", {
          repo,
          version: stamp.version,
          commit,
        });
      }
      return success({
        status: !changed
          ? DatasetPublishStatus.UNCHANGED
          : commit === null
            ? DatasetPublishStatus.WOULD_PUBLISH
            : DatasetPublishStatus.PUBLISHED,
        version: stamp.version,
        datasetUrl,
        changes,
      });
    } catch (error) {
      logger.error("[RefusalDataset] publishing failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
