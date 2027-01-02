import "server-only";

/**
 * IndexNow submitter: diffs the live sitemap URL set against the fingerprints
 * stored after previous pings and streams new or changed URLs in small
 * incremental batches (prioritizing dated blog posts, skills and changelog
 * ahead of bulk compare pages). Idempotent; submits on production only.
 */
import { warmModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { RunningTaskRegistry } from "next-vibe/tasks/watchdog/registry";

import { configScopedTranslation } from "@/env/i18n";
import { listSitemapUrls } from "@/seo/sitemap/build-sitemap";
import { loadSitemapInputs } from "@/seo/sitemap/sitemap-source";

import {
  INDEXNOW_MAX_URLS_PER_REQUEST,
  INDEXNOW_STREAM_BATCH_DELAY_MS,
  INDEXNOW_STREAM_BATCH_SIZE,
  INDEXNOW_STREAM_MAX_URLS_PER_TICK,
  INDEXNOW_URL_SLICE,
} from "./constants";
import type {
  IndexNowPostRequestOutput,
  IndexNowPostResponseOutput,
} from "./definition";
import {
  chunk,
  fingerprintUrls,
  pendingUrls,
  prioritizePendingUrls,
  withContentRevisions,
} from "./diff";
import { IndexNowStatus, IndexNowUrlStatus } from "./enum";
import type { IndexNowT } from "./i18n";
import { checkIndexNowKey, indexNowKeyUrl } from "./key-check";
import {
  type IndexNowBatchResult,
  isIndexNowProductionInstance,
  readSubmittedFingerprints,
  submitIndexNowUrls,
  writeSubmittedFingerprints,
} from "./notify";

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function observeSitemapPhase<T>(
  phase: string,
  run: () => T | Promise<T>,
): Promise<T> {
  const end = RunningTaskRegistry.beginPhase(`indexnow:${phase}`);
  try {
    return await run();
  } finally {
    end();
  }
}

/**
 * The cron run's pure steps without submitting or writing anything: sitemap
 * inputs (the site's own pages), model facts, sitemap URL list, content revisions, fingerprints and the stored
 * fingerprint read (drizzle query + zod schema). Run at boot so the first
 * scheduled run after a deploy does not pay their cold cost under traffic
 * (prod [EventLoop] j3QwAFMc 12-10 14:31 at 407 s uptime: zod, pendingUrls
 * and drizzle timestamp frames).
 */
export async function warmIndexNowRun(): Promise<void> {
  // The run's own inputs: a site's pages list its apps, whose first build
  // held the loop inside the first cron run (prod aRPdsS-S 2027-01-02).
  const { availability, storedPages } = await loadSitemapInputs(
    createEndpointLogger(false, defaultLocale),
  );
  await warmModelFacts(availability);
  const urls = await withContentRevisions(
    listSitemapUrls(availability, storedPages),
  );
  const fingerprints = await fingerprintUrls(urls, INDEXNOW_URL_SLICE);
  const previous = await readSubmittedFingerprints();
  pendingUrls(urls, previous, false, fingerprints);
}

export class IndexNowRepository {
  static async run(
    data: IndexNowPostRequestOutput,
    logger: EndpointLogger,
    t: IndexNowT,
  ): Promise<ResponseType<IndexNowPostResponseOutput>> {
    try {
      const { t: configT } = configScopedTranslation.scopedT("en-GLOBAL");
      const baseUrl = configT("websiteUrl").replace(/\/+$/, "");
      const host = new URL(baseUrl).host;
      const inspected = data.url ? URL.parse(data.url, baseUrl) : null;
      if (data.url && !inspected) {
        return fail({
          message: t("post.errors.validation.description"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (inspected) {
        inspected.hash = "";
      }

      const { availability, storedPages } = await observeSitemapPhase(
        "read-inputs",
        () => loadSitemapInputs(logger),
      );
      await warmModelFacts(availability);
      const rawUrls = await observeSitemapPhase("list-urls", () =>
        listSitemapUrls(availability, storedPages, baseUrl),
      );
      await pause(0);
      const urls = await observeSitemapPhase("content-revisions", () =>
        withContentRevisions(rawUrls),
      );
      // Hashing every sitemap URL in one go stalled the event loop (~380 ms
      // on prod); fingerprintUrls yields between slices.
      const fingerprints = await observeSitemapPhase("fingerprint-urls", () =>
        fingerprintUrls(urls, INDEXNOW_URL_SLICE),
      );
      const previous = await readSubmittedFingerprints();
      await pause(0);
      const pending = await observeSitemapPhase("prioritize-urls", () =>
        prioritizePendingUrls(
          pendingUrls(urls, previous, data.force && !inspected, fingerprints),
        ),
      );

      const base = {
        host,
        totalUrls: urls.length,
        pendingUrls: pending.length,
      };

      if (inspected) {
        const checkedUrl = inspected.href;
        const index = urls.findIndex(({ url }) => url === checkedUrl);
        const fingerprint = fingerprints[index];
        const urlStatus = fingerprint
          ? previous.has(fingerprint)
            ? IndexNowUrlStatus.SENT
            : IndexNowUrlStatus.PENDING
          : IndexNowUrlStatus.NOT_LISTED;
        return success({
          ...base,
          status: IndexNowStatus.DRY_RUN,
          checkedUrl,
          urlStatus,
          submittedUrls: 0,
          requests: 0,
        });
      }

      if (pending.length === 0) {
        logger.debug("IndexNow: sitemap unchanged, nothing to submit", base);
        return success({
          ...base,
          status: IndexNowStatus.UNCHANGED,
          submittedUrls: 0,
          requests: 0,
        });
      }

      if (data.dryRun || !isIndexNowProductionInstance()) {
        const status = data.dryRun
          ? IndexNowStatus.DRY_RUN
          : IndexNowStatus.NOT_PRODUCTION;
        logger.info("IndexNow: pending URLs not submitted", {
          ...base,
          status,
        });
        return success({ ...base, status, submittedUrls: 0, requests: 0 });
      }

      // The search engines verify the key file first and reject everything
      // when it redirects or is missing: check it ourselves before sending.
      const keyCheck = await checkIndexNowKey(baseUrl);
      if (!keyCheck.ok) {
        logger.error("IndexNow: key file unreachable, submission skipped", {
          ...base,
          keyUrl: keyCheck.keyUrl,
          httpStatus: keyCheck.status,
          location: keyCheck.location,
          finalUrl: keyCheck.finalUrl,
          contentType: keyCheck.contentType,
          body: keyCheck.body,
        });
        return fail({
          message: t("post.errors.keyUnreachable.description"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }

      // Keep only fingerprints still in the sitemap, so the row stays small.
      const current = new Set(fingerprints);
      const submitted = new Set(
        [...previous].filter((fingerprint) => current.has(fingerprint)),
      );
      // Routine scheduled runs stream in small batches with a per-tick cap so
      // Bing sees streaming updates rather than giant periodic dumps.
      const toSubmit = data.force
        ? pending
        : pending.slice(0, INDEXNOW_STREAM_MAX_URLS_PER_TICK);
      const batchSize = data.force
        ? INDEXNOW_MAX_URLS_PER_REQUEST
        : INDEXNOW_STREAM_BATCH_SIZE;
      const batches = chunk(toSubmit, batchSize);

      let submittedUrls = 0;
      let requests = 0;
      let failure: IndexNowBatchResult | null = null;

      for (let index = 0; index < batches.length; index++) {
        const batch = batches[index];
        if (!batch) {
          continue;
        }
        if (index > 0 && !data.force) {
          await pause(INDEXNOW_STREAM_BATCH_DELAY_MS);
        }
        requests++;
        const result = await submitIndexNowUrls(host, baseUrl, batch);
        if (!result.ok) {
          failure = result;
          break;
        }
        submittedUrls += batch.length;
        for (const fingerprint of await fingerprintUrls(
          batch,
          INDEXNOW_URL_SLICE,
        )) {
          submitted.add(fingerprint);
        }
        logger.info("IndexNow: streaming batch accepted", {
          host,
          urls: batch.length,
          status: result.status,
        });
      }

      await writeSubmittedFingerprints(submitted);

      if (failure) {
        // The key file passed the preflight above, so a 403
        // "SiteVerificationNotCompleted" means the engine has not finished
        // verifying the (newly reachable) key yet, not that the key is wrong
        // (prod 2026-11-25 10:02, right after the key file stopped 307ing).
        const rejectionCode =
          /"errorCode"\s*:\s*"([A-Za-z]{1,64})"/.exec(failure.body)?.[1] ??
          null;
        logger.error("IndexNow: submission rejected", {
          ...base,
          submittedUrls,
          httpStatus: failure.status,
          response: failure.body,
          transportFailure: failure.transportFailure,
          batchSize: batches[requests - 1]?.length,
          rejectionCode,
          keyReachable: true,
          keyUrl: indexNowKeyUrl(baseUrl),
          verificationPending: rejectionCode === "SiteVerificationNotCompleted",
        });
        return fail({
          message: failure.transportFailure
            ? t("post.errors.network.description")
            : t("post.errors.server.description"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }

      logger.info("IndexNow: streamed sitemap URLs", {
        ...base,
        submittedUrls,
        remainingUrls: Math.max(0, pending.length - submittedUrls),
        requests,
      });
      return success({
        ...base,
        status: IndexNowStatus.SUBMITTED,
        submittedUrls,
        requests,
      });
    } catch (error) {
      logger.error("IndexNow: run failed", parseError(error));
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
