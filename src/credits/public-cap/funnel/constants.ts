/**
 * Free-tier funnel events (public_cap_events.kind), one row per event:
 * `funnel:<metric>:<stage>:<prompt>`. The stage is the hourly slot stage the
 * visitor was in, so conversion per stage is measurable in the cap widget.
 */

import { FREE_TIER_STAGES, type FreeTierStage } from "../pacing";

export const CREDITS_FREE_TIER_FUNNEL_ALIAS = "free-tier-funnel" as const;

export const FUNNEL_EVENT_PREFIX = "funnel:";

/**
 * - shown / clicked / dismissed: a prompt or the slot-full card was seen,
 *   its action taken, or closed.
 * - notify: a signed-in visitor asked for an email when the next slot opens.
 * - notifySent: that email went out.
 */
export const FUNNEL_METRICS = [
  "shown",
  "clicked",
  "dismissed",
  "notify",
  "notifySent",
] as const;
export type FunnelMetric = (typeof FUNNEL_METRICS)[number];

/** Client-reported metrics (notifySent is written by the notify task only). */
export const FUNNEL_CLIENT_METRICS = [
  "shown",
  "clicked",
  "dismissed",
  "notify",
] as const;
export type FunnelClientMetric = (typeof FUNNEL_CLIENT_METRICS)[number];

/**
 * Which prompt: the next free tier for the visitor (signup, newsletter, plan)
 * or the slot-full card.
 */
export const FUNNEL_PROMPTS = [
  "signup",
  "newsletter",
  "plan",
  "slotFull",
] as const;
export type FunnelPrompt = (typeof FUNNEL_PROMPTS)[number];

export function funnelEventKind(
  metric: FunnelMetric,
  stage: FreeTierStage,
  prompt: FunnelPrompt,
): string {
  return `${FUNNEL_EVENT_PREFIX}${metric}:${stage}:${prompt}`;
}

export function parseFunnelEventKind(
  kind: string,
): { metric: FunnelMetric; stage: FreeTierStage; prompt: FunnelPrompt } | null {
  if (!kind.startsWith(FUNNEL_EVENT_PREFIX)) {
    return null;
  }
  const [metricPart, stagePart, promptPart] = kind
    .slice(FUNNEL_EVENT_PREFIX.length)
    .split(":");
  const metric = FUNNEL_METRICS.find((m) => m === metricPart);
  const stage = FREE_TIER_STAGES.find((s) => s === stagePart);
  const prompt = FUNNEL_PROMPTS.find((p) => p === promptPart);
  return metric && stage && prompt ? { metric, stage, prompt } : null;
}

/** Conversion stats look back this many days. */
export const FUNNEL_STATS_DAYS = 7;

/** One prompt per kind per browser session (sessionStorage key prefix). */
export const FUNNEL_SESSION_KEY_PREFIX = "vibe.freeTierPrompt.";
