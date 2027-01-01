/**
 * Model Catalog Scan Repository
 * Fetches provider model lists + live prices, diffs them against our model
 * definitions, stores the report and mails it to the ops inboxes.
 * Report only: prod never edits model definitions.
 */

import "server-only";

import { and, desc, eq, gte, isNotNull, lt, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { CampaignType } from "@/messenger/accounts/enum";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { chatMessages, type MessageMetadata } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { PRICE_FETCHERS } from "../model-prices/fetchers";
import { hostTariffCatalogChanges } from "../model-prices/host-tariffs";
import type {
  PriceFetcher,
  ProviderPriceResult,
} from "../model-prices/providers/base";
import { toolPriceCatalogChanges } from "../model-prices/tool-prices";
import { ApiProvider } from "../models";
import {
  EARLIER_SCANS_COMPARED,
  FIRST_SCAN_LOOKBACK_DAYS,
  HISTORY_LIMIT,
  LOOKBACK_MARGIN_HOURS,
  MODEL_CATALOG_REPORT_RECIPIENTS,
  OBSERVED_COST_MAX_ROWS,
  OBSERVED_COST_WINDOW_DAYS,
  PRICE_RISE_USE_DAYS,
  SOURCE_TIMEOUT_MS,
} from "./constants";
import { type ModelCatalogScan, modelCatalogScans } from "./db";
import type {
  ModelCatalogScanGetRequestOutput,
  ModelCatalogScanGetResponseOutput,
  ModelCatalogScanPostRequestOutput,
  ModelCatalogScanPostResponseOutput,
} from "./definition";
import {
  collectCatalogRefs,
  composeReportText,
  type DailyProviderUse,
  findDeprecations,
  findMissingUpstream,
  findNewlyGone,
  findNewModels,
  findObservedCostGaps,
  findPriceChanges,
  findPriceRises,
  findTierPriceChanges,
  hasNews,
  type ObservedCostSample,
  routeUseKey,
} from "./diff";
import type { ModelCatalogScanT } from "./i18n";
import { buildModelCatalogScanMail } from "./report-email";
import {
  catalogCoverage,
  type CatalogReport,
  type CatalogScanSummary,
  type CatalogSourceStatus,
} from "./schema";
import { fetchUpstreamListings } from "./sources";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const observedCostProviderSchema = z.enum(ApiProvider);

async function runFetcher(
  fetcher: PriceFetcher,
  logger: EndpointLogger,
): Promise<ProviderPriceResult> {
  const failed = (error: string): ProviderPriceResult => ({
    provider: fetcher.providerName,
    modelsFound: 0,
    modelsUpdated: 0,
    updates: [],
    failures: [],
    error,
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<ProviderPriceResult>((resolve) => {
    timer = setTimeout(
      () => resolve(failed(`timed out after ${SOURCE_TIMEOUT_MS / 1000}s`)),
      SOURCE_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([fetcher.fetch(logger), timeout]);
  } catch (error) {
    return failed(parseError(error).message);
  } finally {
    clearTimeout(timer);
  }
}

function finiteOrZero(value: number | undefined): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** What each model's use costs at its provider a day, from the ledger. */
async function loadDailyUse(
  now: Date,
  logger: EndpointLogger,
): Promise<Map<string, DailyProviderUse> | null> {
  const apiProvider = sql<string>`${creditTransactions.metadata}->>'apiProvider'`;
  const usd = sql`SUM(COALESCE((${creditTransactions.metadata}->>'upstreamCostUsd')::numeric, 0) + COALESCE((${creditTransactions.metadata}->>'fallbackCostUsd')::numeric, 0))`;
  try {
    const rows = await db
      .select({
        modelId: creditTransactions.modelId,
        apiProvider,
        usd: sql<number>`${usd}`.mapWith(Number),
        listPricedUsd:
          sql<number>`COALESCE(${usd} FILTER (WHERE ${creditTransactions.metadata}->>'billingBasis' IS DISTINCT FROM 'upstream_cost'), 0)`.mapWith(
            Number,
          ),
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          isNotNull(creditTransactions.modelId),
          isNotNull(apiProvider),
          gte(
            creditTransactions.createdAt,
            new Date(now.getTime() - PRICE_RISE_USE_DAYS * DAY_MS),
          ),
        ),
      )
      .groupBy(creditTransactions.modelId, apiProvider);
    return new Map(
      rows.map((row) => [
        routeUseKey(row.modelId ?? "", row.apiProvider),
        {
          usd: row.usd / PRICE_RISE_USE_DAYS,
          listPricedUsd: row.listPricedUsd / PRICE_RISE_USE_DAYS,
        },
      ]),
    );
  } catch (error) {
    logger.error(
      "Model catalog scan: use per model could not be read",
      parseError(error),
    );
    return null;
  }
}

/**
 * Recent assistant turns with their tokens and charge, for the observed-cost
 * check. Incognito turns are never stored server-side, so this covers stored
 * threads only. A failed read only drops that section, never the scan.
 */
export async function loadObservedCostSamples(
  now: Date,
  logger: EndpointLogger,
): Promise<ObservedCostSample[]> {
  const metadata = chatMessages.metadata;
  const steps = sql`${metadata} #> '{turnTiming,steps}'`;
  const attempts = sql`${steps} #> '{0,attempts}'`;
  try {
    // Keep the sampling limit and order while leaving unrelated JSON in PostgreSQL.
    const rows = await db
      .select({
        model: chatMessages.model,
        sample: sql<
          Pick<
            MessageMetadata,
            | "promptTokens"
            | "completionTokens"
            | "cachedInputTokens"
            | "cacheWriteTokens"
            | "creditCost"
          > & {
            apiProvider: string | null;
            providerModel: string | null;
            singleRoute: boolean | null;
          }
        >`jsonb_build_object(
          'singleRoute', (${steps}) @? 'strict $ ? (@.type() == "array" && @.size() == 1)'
            AND (${attempts}) @? 'strict $ ? (@.type() == "array" && @.size() == 1)',
          'apiProvider', ${attempts} #> '{0,apiProvider}',
          'providerModel', ${attempts} #> '{0,providerModel}',
          'promptTokens', ${metadata} -> 'promptTokens',
          'completionTokens', ${metadata} -> 'completionTokens',
          'cachedInputTokens', ${metadata} -> 'cachedInputTokens',
          'cacheWriteTokens', ${metadata} -> 'cacheWriteTokens',
          'creditCost', ${metadata} -> 'creditCost'
        )`,
      })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
          isNotNull(chatMessages.model),
          gte(
            chatMessages.createdAt,
            new Date(now.getTime() - OBSERVED_COST_WINDOW_DAYS * DAY_MS),
          ),
          sql`${metadata} ? 'creditCost'`,
          sql`${metadata} ? 'promptTokens'`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt))
      .limit(OBSERVED_COST_MAX_ROWS);
    return rows.flatMap(({ model, sample }): ObservedCostSample[] => {
      const { providerModel, singleRoute } = sample;
      const apiProvider = observedCostProviderSchema.safeParse(
        sample.apiProvider,
      ).data;
      if (
        !model ||
        !singleRoute ||
        !apiProvider ||
        typeof providerModel !== "string" ||
        !providerModel
      ) {
        return [];
      }
      return [
        {
          modelId: model,
          apiProvider,
          providerModel,
          promptTokens: finiteOrZero(sample.promptTokens),
          completionTokens: finiteOrZero(sample.completionTokens),
          cachedInputTokens: finiteOrZero(sample.cachedInputTokens),
          cacheWriteTokens: finiteOrZero(sample.cacheWriteTokens),
          creditCost: finiteOrZero(sample.creditCost),
        },
      ];
    });
  } catch (error) {
    logger.error(
      "Model catalog scan: observed-cost samples failed",
      parseError(error),
    );
    return [];
  }
}

function toSummary(row: ModelCatalogScan): CatalogScanSummary {
  return {
    id: row.id,
    scannedAt: row.createdAt.toISOString(),
    newModels: row.newModelCount,
    priceChanges: row.priceChangeCount,
    missingUpstream: row.missingCount,
    deprecations: row.deprecationCount,
    sourceErrors: row.sourceErrorCount,
    emailedTo: row.emailedTo,
    emailError: row.emailError,
  };
}

export class ModelCatalogScanRepository {
  static async open(
    data: ModelCatalogScanGetRequestOutput,
    actor: SenseActor,
    logger: EndpointLogger,
    t: ModelCatalogScanT,
  ): Promise<ResponseType<ModelCatalogScanGetResponseOutput>> {
    const report = await this.getLatest(
      logger,
      t,
      data.figures?.length ? data.range : undefined,
    );
    if (!report.success) {
      return report;
    }
    if (data.figures?.length) {
      const coverage =
        report.data.report && catalogCoverage(report.data.report);
      return success({
        ...report.data,
        uncensored:
          coverage && wantsFigure(data.figures, "uncensored")
            ? countFigure(coverage.uncensored, { range: data.range })
            : undefined,
        failedSources:
          coverage && wantsFigure(data.figures, "failedSources")
            ? countFigure(coverage.failedSources, { range: data.range })
            : undefined,
      });
    }
    const scanTime = report.data.scan && Date.parse(report.data.scan.scannedAt);
    const dashboard = await SenseDashboardRepository.open({
      shipped: {
        dashboard: "model-catalog-scan",
        sources: ["model-catalog-scan"],
        blocks: ["uncensored", "failedSources"].map((figure) => ({
          id: figure,
          source: { tool: "model-catalog-scan", figure },
          display: "tile",
          width: 6,
        })),
      },
      title: t("get.title"),
      actor,
      companyId: null,
      canShare: false,
      period: data.period,
      range: data.range,
      defaultRange: scanTime
        ? { from: new Date(scanTime), to: new Date(scanTime + 1) }
        : undefined,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async getLatest(
    logger: EndpointLogger,
    t: ModelCatalogScanT,
    range?: ModelCatalogScanGetRequestOutput["range"],
  ): Promise<ResponseType<ModelCatalogScanGetResponseOutput>> {
    try {
      const rows = await db
        .select()
        .from(modelCatalogScans)
        .where(
          range &&
            and(
              gte(modelCatalogScans.createdAt, range.from),
              lt(modelCatalogScans.createdAt, range.to),
            ),
        )
        .orderBy(desc(modelCatalogScans.createdAt))
        .limit(HISTORY_LIMIT);
      const latest = rows[0];
      return success({
        scan: latest ? toSummary(latest) : null,
        report: latest?.report ?? null,
        history: rows.map(toSummary),
        reportText: latest
          ? composeReportText(latest.report, latest.createdAt).body
          : t("widget.empty.message"),
      });
    } catch (error) {
      logger.error("Model catalog scan load failed", parseError(error));
      return fail({
        message: t("errors.loadFailed", { error: parseError(error).message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async runScan(
    data: ModelCatalogScanPostRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ModelCatalogScanT,
  ): Promise<ResponseType<ModelCatalogScanPostResponseOutput>> {
    try {
      const now = new Date();
      const earlier = await db
        .select()
        .from(modelCatalogScans)
        .orderBy(desc(modelCatalogScans.createdAt))
        .limit(EARLIER_SCANS_COMPARED);
      const previous = earlier.at(0);

      if (
        previous &&
        !data.force &&
        Math.floor(now.getTime() / DAY_MS) ===
          Math.floor(previous.createdAt.getTime() / DAY_MS)
      ) {
        logger.debug("Model catalog scan skipped, recent scan exists", {
          scanId: previous.id,
        });
        return success({
          skipped: true,
          scan: toSummary(previous),
          report: previous.report,
          reportText: composeReportText(previous.report, previous.createdAt)
            .body,
        });
      }

      const since = previous
        ? new Date(
            previous.createdAt.getTime() - LOOKBACK_MARGIN_HOURS * HOUR_MS,
          )
        : new Date(now.getTime() - FIRST_SCAN_LOOKBACK_DAYS * DAY_MS);

      const [listings, costSamples, dailyUse] = await Promise.all([
        fetchUpstreamListings(logger),
        loadObservedCostSamples(now, logger),
        loadDailyUse(now, logger),
      ]);
      // One after another: 21 price lists parsed at once held the main thread
      // for 0.6 s, one alone for at most 0.1 s (2kUJ_y6gGsGEaGsz).
      const priceResults: ProviderPriceResult[] = [];
      for (const fetcher of PRICE_FETCHERS) {
        priceResults.push(await runFetcher(fetcher, logger));
      }

      const refs = collectCatalogRefs();
      const sources: CatalogSourceStatus[] = [
        ...listings.map((l) => ({
          source: l.source,
          ok: l.ok,
          modelCount: l.models.length,
          error: l.error,
        })),
        ...priceResults.map((r) => ({
          source: `${r.provider} (prices)`,
          ok: r.error === undefined,
          modelCount: r.modelsFound,
          error: r.error ?? null,
        })),
      ];
      const priceChanges = [
        ...findPriceChanges(
          priceResults.flatMap((r) => r.updates),
          refs,
        ),
        ...findTierPriceChanges(
          priceResults.flatMap((r) => r.settingsUpdates ?? []),
          refs,
        ),
      ];
      const report: CatalogReport = {
        newSince: since.toISOString(),
        newModels: findNewModels(listings, refs, since),
        priceRises: findPriceRises(priceChanges, refs, costSamples, dailyUse),
        priceChanges: [
          ...priceChanges,
          ...toolPriceCatalogChanges(
            priceResults.flatMap((r) => r.toolPriceUpdates ?? []),
          ),
          ...hostTariffCatalogChanges(
            priceResults.flatMap((r) => r.hostTariffUpdates ?? []),
          ),
        ],
        missingUpstream: findMissingUpstream(listings, refs),
        deprecations: findDeprecations(listings, refs),
        observedCostGaps: findObservedCostGaps(costSamples, refs),
        sources,
      };

      const [inserted] = await db
        .insert(modelCatalogScans)
        .values({
          newModelCount: report.newModels.length,
          priceChangeCount: report.priceChanges.length,
          missingCount: report.missingUpstream.length,
          deprecationCount: report.deprecations.length,
          sourceErrorCount: sources.filter((s) => !s.ok).length,
          report,
        })
        .returning();
      if (!inserted) {
        return fail({
          message: t("errors.scanFailed", { error: "insert returned no row" }),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }

      // The routes stay as they are: a provider may keep serving a model it no
      // longer lists. Whether to retire it is decided from this one report.
      for (const gone of findNewlyGone(
        report.missingUpstream,
        listings,
        earlier,
      )) {
        logger.error("A model we serve left its provider's list", {
          modelId: gone.modelId,
          apiProvider: gone.apiProvider,
          providerModel: gone.providerModel,
          legacy: gone.legacy,
        });
      }

      const text = composeReportText(report, inserted.createdAt, locale);
      let row = inserted;
      if (data.sendEmail && (data.force || hasNews(report, previous?.report))) {
        const mailLocale = getInternalMailLocale();
        const mail = buildModelCatalogScanMail(
          report,
          inserted.createdAt,
          mailLocale,
        );
        const emailedTo: string[] = [];
        const errors: string[] = [];
        for (const to of MODEL_CATALOG_REPORT_RECIPIENTS) {
          // Platform system SMTP: the path signup and admin mails use on prod.
          const sent = await EmailSendingRepository.sendEmail(
            {
              ...mail,
              templateId: "model-catalog-report",
              toEmail: to,
              toName: to,
              locale: mailLocale,
              campaignType: CampaignType.SYSTEM,
            },
            logger,
            mailLocale,
          );
          if (sent.success) {
            emailedTo.push(to);
          } else {
            errors.push(`${to}: ${sent.message}`);
          }
        }
        const [updated] = await db
          .update(modelCatalogScans)
          .set({
            emailedTo,
            emailError: errors.length > 0 ? errors.join("; ") : null,
            updatedAt: new Date(),
          })
          .where(eq(modelCatalogScans.id, inserted.id))
          .returning();
        row = updated ?? inserted;
        if (errors.length > 0) {
          logger.error("Model catalog scan email failed", {
            errors: errors.join("; "),
          });
        }
      }

      logger.info("Model catalog scan stored", {
        scanId: row.id,
        newModels: report.newModels.length,
        priceChanges: report.priceChanges.length,
        missingUpstream: report.missingUpstream.length,
        deprecations: report.deprecations.length,
        observedCostGaps: report.observedCostGaps?.length ?? 0,
      });

      return success({
        skipped: false,
        scan: toSummary(row),
        report,
        reportText: text.body,
      });
    } catch (error) {
      logger.error("Model catalog scan failed", parseError(error));
      return fail({
        message: t("errors.scanFailed", { error: parseError(error).message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
