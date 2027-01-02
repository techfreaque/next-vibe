/**
 * The one race of a page's calls: a lead scraper lane, a second lane after it
 * or beside it, and our own fetch. The first good answer wins.
 */

import "server-only";

import { directPageHasContent } from "../direct-early";
import { type DirectLaneResult, targetRefusedByPolicy } from "../direct-fetch";
import { timedScrappeyAttempt } from "./attempt";
import { isUnsolvedRequestChallenge, premiumAnswered } from "./attempt-outcome";
import type { FetchUrlService } from "./service";
import {
  policyBlocked,
  shouldRetryScrapeMode,
  siteAnswerFailure,
  siteAnswerIsFinal,
} from "./site-answer";
import { directStandInEligible } from "./stand-in";
import {
  type FetchResult,
  type KeptStatuslessPage,
  type ScrapeAttempt,
  type ScrapeMode,
  type ScrappeyResponse,
  TERMINAL_VERIFIED_TARGET_STATUSES,
} from "./types";

/** What the calls of one page share. */
export interface LaneContext {
  service: FetchUrlService;
  url: string;
  urlKey: string;
  fetchImpl: typeof globalThis.fetch;
  allowTargetErrorHtml: boolean;
  kept: KeptStatuslessPage;
  directStandIn: (() => Promise<DirectLaneResult>) | undefined;
}

export interface LanePlan {
  lead: ScrapeMode;
  leadPremium?: boolean;
  /**
   * The second lane. It runs after a lead that failed early, and beside a lead
   * still silent after `besideAfterMs` (never beside it when null).
   */
  other?: { mode: ScrapeMode; besideAfterMs: number | null; premium: boolean };
  /**
   * How our own fetch takes part:
   * - "probe": from the first second, answers with a page of real text. A
   *   request lane failing beside the browser then gets the premium pool and
   *   our fetch as stand-in.
   * - "when-quiet": from the quiet mark, answers with any page
   * - "site-only": already running, only the site's final answer counts
   */
  own: "probe" | "when-quiet" | "site-only";
  ownAllowed: () => boolean;
  /** The failure reported when the site's final answer ends the race. */
  prior?: Extract<FetchResult<ScrappeyResponse>, { ok: false }>;
}

type Lane = "lead" | "other" | "premium";
type Settled =
  | { event: Lane; result: FetchResult<ScrappeyResponse> }
  | { event: "own"; standIn: DirectLaneResult }
  | { event: "quiet" }
  | { event: "beside-due" };

/** What a browser win over a failed request lane teaches for later fetches. */
async function rememberBrowserWin(
  { service, url, urlKey }: LaneContext,
  request: FetchResult<ScrappeyResponse>,
): Promise<void> {
  if (request.ok) {
    return;
  }
  // Only a denial from this URL establishes a reason to prefer the
  // browser. A scraper-side error can recover on the next request.
  if (
    request.solutionVerified === true &&
    request.failureStage === "target-status" &&
    request.targetUrlEvidence?.reportedRelation === "same-url" &&
    (request.targetStatusCode === 401 || request.targetStatusCode === 403)
  ) {
    await service.memory.rememberBrowserOnlyUrl(urlKey);
  }
  // The supplier says request mode cannot pass this site's anti-bot
  // challenge: the host's other pages skip the request call.
  if (
    request.solutionVerified !== true &&
    request.supplierError?.reportsUnsolvedChallenge === true
  ) {
    await service.memory.rememberBrowserHost(url);
  }
}

function terminalSiteAnswer(result: FetchResult<ScrappeyResponse>): boolean {
  return (
    !result.ok &&
    result.solutionVerified === true &&
    result.failureStage === "target-status" &&
    result.targetStatusCode !== undefined &&
    TERMINAL_VERIFIED_TARGET_STATUSES.has(result.targetStatusCode)
  );
}

export async function raceLanes(
  context: LaneContext,
  plan: LanePlan,
): Promise<FetchResult<ScrappeyResponse>> {
  const { service, url, kept, directStandIn } = context;
  const probing = plan.own === "probe";
  const startedAt = performance.now();
  const running = new Map<Settled["event"], Promise<Settled>>();
  const timers: ReturnType<typeof setTimeout>[] = [];
  const cancels: AbortController[] = [];
  // Each lane owns its list: two running calls would write the same position.
  const attempts: Record<Lane, ScrapeAttempt[]> = {
    lead: [],
    other: [],
    premium: [],
  };
  const results = new Map<Lane, FetchResult<ScrappeyResponse>>();
  const ordered = (): ScrapeAttempt[] => [
    ...attempts.lead,
    ...attempts.other,
    ...attempts.premium,
  ];

  const start = (
    lane: Lane,
    mode: ScrapeMode,
    premium: boolean,
    hedgeStartedAtMs?: number,
  ): Promise<FetchResult<ScrappeyResponse>> => {
    const cancel = new AbortController();
    cancels.push(cancel);
    const run = timedScrappeyAttempt(
      service,
      url,
      mode,
      context.fetchImpl,
      context.allowTargetErrorHtml,
      attempts[lane],
      kept,
      cancel.signal,
      hedgeStartedAtMs,
      premium,
    );
    running.set(
      lane,
      run.then((result) => ({ event: lane, result })),
    );
    return run;
  };
  const after = (event: "quiet" | "beside-due", ms: number): void => {
    running.set(
      event,
      new Promise<Settled>((resolve) => {
        timers.push(setTimeout(() => resolve({ event }), ms));
      }),
    );
  };
  // Our own fetch runs once per page (the service keeps its promise).
  let challenged = false;
  const startOwn = (): void => {
    if (directStandIn && plan.ownAllowed()) {
      running.set(
        "own",
        directStandIn().then((standIn) => {
          challenged =
            !standIn.ok && standIn.evidence.challengeMarker !== undefined;
          return { event: "own" as const, standIn };
        }),
      );
    }
  };
  // Every way out ends what still runs. A cancelled call has already added
  // its attempt, so nothing waits for its transport.
  const end = (
    result: FetchResult<ScrappeyResponse>,
    standIn?: DirectLaneResult,
  ): FetchResult<ScrappeyResponse> => {
    timers.forEach(clearTimeout);
    cancels.forEach((cancel) => cancel.abort());
    return {
      ...result,
      scraperAttempts: ordered(),
      ...(standIn && !result.ok && { directStandIn: standIn }),
    };
  };

  const lead = start("lead", plan.lead, plan.leadPremium === true);
  if (plan.own !== "when-quiet") {
    startOwn();
  }
  const other = plan.other;
  const besideAfterMs = other?.besideAfterMs ?? null;
  if (plan.own === "when-quiet") {
    after("quiet", service.BROWSER_QUIET_HEDGE_MS);
  }
  if (besideAfterMs !== null) {
    after("beside-due", besideAfterMs);
  }

  let quiet = false;
  let otherStarted = false;
  let standingIn = false;
  let standInFailed: DirectLaneResult | undefined;
  const startOther = (mode: ScrapeMode, premium: boolean): void => {
    running.delete("beside-due");
    // A page whose time is used up starts no further call.
    if (!otherStarted && (kept.endsAtMs ?? Infinity) - performance.now() >= 1) {
      otherStarted = true;
      void start(
        "other",
        mode,
        premium || (probing && challenged),
        probing ? Math.round(performance.now() - startedAt) : undefined,
      );
    }
  };
  /** The request lane failed at the supplier while the browser still runs:
   * our own fetch reads the same unrendered page and stands in for it. */
  const standIn = (failed: FetchResult<ScrappeyResponse>): void => {
    if (directStandIn && directStandInEligible(service, url, failed)) {
      standingIn = true;
      running.set(
        "own",
        directStandIn().then((own) => ({
          event: "own" as const,
          standIn: own,
        })),
      );
    }
  };

  while (
    running.has("lead") ||
    running.has("other") ||
    running.has("premium")
  ) {
    const settled = await Promise.race(running.values());
    running.delete(settled.event);

    if (settled.event === "quiet") {
      quiet = true;
      startOwn();
      continue;
    }
    if (settled.event === "beside-due") {
      if (other) {
        startOther(other.mode, other.premium);
      }
      continue;
    }
    if (settled.event === "own") {
      const own = settled.standIn;
      if (plan.own !== "when-quiet" && siteAnswerIsFinal(own.evidence)) {
        // Beside a probe, a failure that already came stays the reported one.
        const prior = probing ? [...results.values()][0] : undefined;
        return end(
          plan.prior ??
            (prior && !prior.ok ? prior : siteAnswerFailure(own.evidence)),
          own,
        );
      }
      const answers = standingIn
        ? own.ok || targetRefusedByPolicy(own.evidence)
        : probing
          ? results.size === 0 && own.ok && directPageHasContent(own)
          : plan.own === "when-quiet" &&
            (own.ok || targetRefusedByPolicy(own.evidence));
      if (answers) {
        // The lane our fetch answers for stays the reported one.
        const reported = standingIn ? results.get("other") : undefined;
        if (reported) {
          return end(reported, own);
        }
        cancels.forEach((cancel) => cancel.abort());
        return end(await lead, own);
      }
      if (plan.own === "when-quiet") {
        if (siteAnswerIsFinal(own.evidence)) {
          return end(siteAnswerFailure(own.evidence), own);
        }
        standInFailed = own;
      }
      continue;
    }

    const { event, result } = settled;
    results.set(event, result);
    if (event === "premium") {
      if (premiumAnswered(result)) {
        return end(result);
      }
      const request = results.get("other");
      if (request) {
        standIn(request);
      }
      continue;
    }
    // Beside a probe, only the first lane to settle can end the race by the
    // site's terminal status; later ones are weighed against each other.
    const first = results.size === 1;
    if (
      result.ok ||
      result.blockedByPolicy ||
      ((!probing || first) && terminalSiteAnswer(result))
    ) {
      if (probing && event === "lead" && result.ok) {
        const request = results.get("other");
        if (request) {
          await rememberBrowserWin(context, request);
        } else if (challenged && otherStarted) {
          await service.memory.rememberBrowserHost(url);
        }
      }
      return end(result);
    }

    if (event === "lead" && other && !otherStarted) {
      // The lead failed before the second lane ran beside it.
      const retry = shouldRetryScrapeMode(result);
      if (besideAfterMs !== null && quiet) {
        if (retry) {
          startOther(other.mode, other.premium);
        } else {
          running.delete("beside-due");
        }
        continue;
      }
      if (!retry || (kept.endsAtMs ?? Infinity) - performance.now() < 1) {
        return end(result, standInFailed);
      }
      timers.forEach(clearTimeout);
      const next = await raceLanes(context, {
        lead: other.mode,
        leadPremium: other.premium,
        own: probing ? "site-only" : "when-quiet",
        ownAllowed: probing
          ? plan.ownAllowed
          : (): boolean => directStandInEligible(service, url, result),
        ...(probing && { prior: result }),
      });
      return {
        ...next,
        scraperAttempts: [...ordered(), ...(next.scraperAttempts ?? [])],
      };
    }

    if (
      probing &&
      first &&
      event === "other" &&
      !challenged &&
      isUnsolvedRequestChallenge(result)
    ) {
      // The supplier's default pool could not pass the site's challenge in
      // request mode; its premium pool can, in about 2 s (prod
      // 01WZYSiY_a6BbeGc 2026-12-19 www.patreon.com). It races the browser.
      // A request call bills 0.1 Scrappey balance with or without the pool, a
      // browser call 1.0, failed calls nothing (balance delta 2026-12-19).
      void start(
        "premium",
        "request",
        true,
        Math.round(performance.now() - startedAt),
      );
    } else if (probing && first && event === "other") {
      standIn(result);
    }
  }
  timers.forEach(clearTimeout);

  const byMode = new Map<ScrapeMode, FetchResult<ScrappeyResponse>>();
  for (const [lane, result] of results) {
    const mode = lane === "lead" ? plan.lead : other?.mode;
    if (lane !== "premium" && mode) {
      byMode.set(mode, result);
    }
  }
  const browser = byMode.get("browser");
  const request = byMode.get("request");
  if (browser?.blockedByPolicy || request?.blockedByPolicy) {
    return end(policyBlocked());
  }
  // A browser failure that the other mode cannot recover stays the reported one.
  const final =
    browser && request
      ? shouldRetryScrapeMode(browser)
        ? request
        : browser
      : await lead;
  return end(
    final,
    standingIn && directStandIn ? await directStandIn() : standInFailed,
  );
}
