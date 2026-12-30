import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import {
  type AnalyticsWindow,
  type AnalyticsWindowInput,
  resolveAnalyticsWindow,
  utcDay,
} from "next-vibe/unified-ui/analytics/window";

import type { AcquisitionReportResponseOutput } from "./definition";

const DAY_MS = 86_400_000;

/**
 * Default Acquisition to last 7 complete UTC days vs the prior 7 complete UTC
 * days (weekday aligned). Preset windows end at UTC midnight today so partial
 * today is never mixed into complete-day comparisons; custom ranges stay exact.
 */
export function resolveCompleteLeadWindow(
  input: AnalyticsWindowInput,
  now: Date = new Date(),
  dataFloor?: Date | null,
): AnalyticsWindow {
  const range = input.range ?? AnalyticsRange.LAST_7_DAYS;
  if (range === AnalyticsRange.CUSTOM || range === AnalyticsRange.ALL_TIME) {
    return resolveAnalyticsWindow({ ...input, range }, now, dataFloor);
  }
  const yesterdayEnd = new Date(utcDay(now).getTime() - 1);
  return resolveAnalyticsWindow({ ...input, range }, yesterdayEnd, dataFloor);
}

export interface TrafficConversionBridgeReady {
  kind: "ready";
  priorSignups: number;
  currentSignups: number;
  totalDelta: number;
  priorVisits: number;
  currentVisits: number;
  visitDelta: number;
  priorRate: number;
  currentRate: number;
  rateDeltaPp: number;
  trafficEffect: number;
  conversionEffect: number;
  rawTrafficEffect: number;
  rawConversionEffect: number;
}

export interface TrafficConversionBridgeUnavailable {
  kind: "unavailable";
  reason: "coverage" | "zeroVisits" | "noComparison";
}

export type TrafficConversionBridge =
  | TrafficConversionBridgeReady
  | TrafficConversionBridgeUnavailable;

/**
 * Exact arithmetic decomposition of signup change:
 *   priorSignups + trafficEffect + conversionEffect = currentSignups
 * where:
 *   trafficEffect    = (currentVisits - priorVisits) * priorRate
 *   conversionEffect = currentVisits * (currentRate - priorRate)
 */
export function computeTrafficConversionBridge({
  currentVisits,
  priorVisits,
  currentSignups,
  priorSignups,
  comparableVisits,
}: {
  currentVisits: number;
  priorVisits: number | null;
  currentSignups: number;
  priorSignups: number | null;
  comparableVisits: boolean;
}): TrafficConversionBridge {
  if (priorSignups === null || priorVisits === null) {
    return { kind: "unavailable", reason: "noComparison" };
  }
  if (!comparableVisits) {
    return { kind: "unavailable", reason: "coverage" };
  }
  if (priorVisits <= 0 || currentVisits <= 0) {
    return { kind: "unavailable", reason: "zeroVisits" };
  }
  const priorRate = priorSignups / priorVisits;
  const currentRate = currentSignups / currentVisits;
  const rawTrafficEffect = (currentVisits - priorVisits) * priorRate;
  const rawConversionEffect = currentVisits * (currentRate - priorRate);
  const totalDelta = currentSignups - priorSignups;
  const trafficEffect = Math.round(rawTrafficEffect);
  const conversionEffect = totalDelta - trafficEffect;
  return {
    kind: "ready",
    priorSignups,
    currentSignups,
    totalDelta,
    priorVisits,
    currentVisits,
    visitDelta: currentVisits - priorVisits,
    priorRate,
    currentRate,
    rateDeltaPp: (currentRate - priorRate) * 100,
    trafficEffect,
    conversionEffect,
    rawTrafficEffect,
    rawConversionEffect,
  };
}

export interface SourceComparisonRow {
  visitSignups?: number;
  key: string | null;
  humanVisits: number;
  signups: number;
  previousSignups: number;
  payers: number;
  previousPayers: number;
  revenueUsd: number;
  isCreatorOrCampaign: boolean;
}

export interface SourceContribution extends SourceComparisonRow {
  delta: number;
  conversionRate: number | null;
}

export function rankSourceContributions(
  rows: readonly SourceComparisonRow[],
): SourceContribution[] {
  return rows
    .map((row) => ({
      ...row,
      delta: row.signups - row.previousSignups,
      conversionRate:
        row.humanVisits > 0 && row.visitSignups !== undefined
          ? row.visitSignups / row.humanVisits
          : null,
    }))
    .toSorted(
      (left, right) =>
        Math.abs(right.delta) - Math.abs(left.delta) ||
        right.signups - left.signups ||
        right.humanVisits - left.humanVisits,
    );
}

export type AcquisitionSignalKind =
  | "creator_no_payers"
  | "source_surge"
  | "source_drop"
  | "low_coverage"
  | "new_source";

export interface AcquisitionSignal {
  id: string;
  kind: AcquisitionSignalKind;
  sourceKey: string | null;
  signups: number;
  previousSignups: number;
  payers: number;
  humanVisits: number;
  percentChange: number | null;
  unknownShare: number | null;
  unknownSignups: number;
  totalSignups: number;
}

export const ACQUISITION_RULES_CHECKED = 5;

export function windowLengthDays(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00.000Z`);
  const end = Date.parse(`${to}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return 0;
  }
  return Math.floor((end - start) / DAY_MS) + 1;
}

/**
 * Evaluate the 5 deterministic DESIGN.md §3 rules with explicit sample floors:
 * 1. Creator/campaign source with 30+ signups and 0 payers (window >= 5 days)
 * 2. Source up 50%+ with 30+ signups
 * 3. Source down 10%+ with 20+ signups
 * 4. Known-source attribution coverage below 70%
 * 5. New source with 10+ signups
 */
export function evaluateAcquisitionSignals({
  sources,
  attributionCoverage,
  windowDays,
}: {
  sources: readonly SourceComparisonRow[];
  attributionCoverage?: {
    totalSignups: number;
    unknownSignups: number;
    knownShare: number | null;
    unknownShare: number | null;
  };
  windowDays: number;
}): { rulesChecked: number; signals: AcquisitionSignal[] } {
  const signals: AcquisitionSignal[] = [];

  for (const row of sources) {
    if (
      row.key !== null &&
      row.isCreatorOrCampaign &&
      windowDays >= 5 &&
      row.signups >= 30 &&
      row.payers === 0
    ) {
      signals.push({
        id: `creator_no_payers:${row.key}`,
        kind: "creator_no_payers",
        sourceKey: row.key,
        signups: row.signups,
        previousSignups: row.previousSignups,
        payers: row.payers,
        humanVisits: row.humanVisits,
        percentChange:
          row.previousSignups > 0
            ? (row.signups - row.previousSignups) / row.previousSignups
            : null,
        unknownShare: null,
        unknownSignups: 0,
        totalSignups: row.signups,
      });
    }

    if (
      row.key !== null &&
      row.signups >= 30 &&
      row.previousSignups > 0 &&
      (row.signups - row.previousSignups) / row.previousSignups >= 0.5
    ) {
      signals.push({
        id: `source_surge:${row.key}`,
        kind: "source_surge",
        sourceKey: row.key,
        signups: row.signups,
        previousSignups: row.previousSignups,
        payers: row.payers,
        humanVisits: row.humanVisits,
        percentChange:
          (row.signups - row.previousSignups) / row.previousSignups,
        unknownShare: null,
        unknownSignups: 0,
        totalSignups: row.signups,
      });
    }

    if (
      row.key !== null &&
      row.signups >= 20 &&
      row.previousSignups > 0 &&
      (row.previousSignups - row.signups) / row.previousSignups >= 0.1
    ) {
      signals.push({
        id: `source_drop:${row.key}`,
        kind: "source_drop",
        sourceKey: row.key,
        signups: row.signups,
        previousSignups: row.previousSignups,
        payers: row.payers,
        humanVisits: row.humanVisits,
        percentChange:
          (row.signups - row.previousSignups) / row.previousSignups,
        unknownShare: null,
        unknownSignups: 0,
        totalSignups: row.signups,
      });
    }

    if (row.key !== null && row.previousSignups === 0 && row.signups >= 10) {
      signals.push({
        id: `new_source:${row.key}`,
        kind: "new_source",
        sourceKey: row.key,
        signups: row.signups,
        previousSignups: 0,
        payers: row.payers,
        humanVisits: row.humanVisits,
        percentChange: null,
        unknownShare: null,
        unknownSignups: 0,
        totalSignups: row.signups,
      });
    }
  }

  if (
    attributionCoverage &&
    attributionCoverage.totalSignups > 0 &&
    attributionCoverage.knownShare !== null &&
    attributionCoverage.knownShare < 0.7
  ) {
    signals.push({
      id: "low_coverage",
      kind: "low_coverage",
      sourceKey: null,
      signups: attributionCoverage.unknownSignups,
      previousSignups: 0,
      payers: 0,
      humanVisits: 0,
      percentChange: null,
      unknownShare: attributionCoverage.unknownShare,
      unknownSignups: attributionCoverage.unknownSignups,
      totalSignups: attributionCoverage.totalSignups,
    });
  }

  return { rulesChecked: ACQUISITION_RULES_CHECKED, signals };
}

function signupRate(
  visits: number | null,
  signups?: number | null,
): number | null {
  return visits !== null &&
    visits > 0 &&
    signups !== null &&
    signups !== undefined
    ? signups / visits
    : null;
}

/** Visits and their conversion rate use the same coverage on the report and blocks. */
export function acquisitionVisits({
  sense,
  coverage,
  window: period,
  kpis,
}: AcquisitionReportResponseOutput): {
  currentVisits: number | null;
  previousVisits: number | null;
  currentRate: number | null;
  previousRate: number | null;
  comparableVisits: boolean;
} {
  const descriptor = sense?.metrics.find(({ key }) => key === "humanVisits");
  const visitCoverage = descriptor
    ? sense?.context.coverage[descriptor.id]
    : undefined;
  const comparableVisits = Boolean(
    visitCoverage?.state === "ready" &&
    coverage.visitsSince &&
    period.previousFrom &&
    coverage.visitsSince <= period.previousFrom,
  );
  const currentVisits =
    !visitCoverage ||
    visitCoverage.state === "ready" ||
    visitCoverage.state === "partial"
      ? kpis.humanVisits.value
      : null;
  const previousVisits = comparableVisits ? kpis.humanVisits.previous : null;
  return {
    currentVisits,
    previousVisits,
    comparableVisits,
    currentRate: signupRate(currentVisits, kpis.visitSignups?.value),
    previousRate: signupRate(previousVisits, kpis.visitSignups?.previous),
  };
}
