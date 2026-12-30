/**
 * Rules for the AI status, pure: what a maker's open incidents say about now,
 * which days had a reported problem, and which model here does the same job.
 * The state comes from the maker's word only. Our own requests can prove that
 * a model answers; a failed one says as much about our route as about theirs,
 * so it never becomes a statement about another company.
 */

import { ModelUtility } from "next-vibe/agent/models/enum";
import type { ModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import { ContentLevel, IntelligenceLevel } from "next-vibe/agent/skills/enum";

import { ComponentState, type ComponentStateValue } from "../enum";
import { historyDates } from "../model";
import type { AiIncident } from "./feeds";
import { AI_HISTORY_DAYS } from "./history-days";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MAX_INCIDENTS = 10;

export interface AiDay {
  /** UTC date, YYYY-MM-DD. */
  date: string;
  state: ComponentStateValue;
}

function severity(outage: boolean): ComponentStateValue {
  return outage ? ComponentState.DOWN : ComponentState.DEGRADED;
}

/** The incident that decides the state now: an outage before anything else. */
export function openIncident(
  incidents: readonly AiIncident[],
): AiIncident | undefined {
  const open = incidents.filter(({ resolvedAt }) => resolvedAt === null);
  return open.find(({ outage }) => outage) ?? open[0];
}

export function aiState(incidents: readonly AiIncident[]): ComponentStateValue {
  const open = openIncident(incidents);
  return open ? severity(open.outage) : ComponentState.OPERATIONAL;
}

/** What was open on one UTC day. */
export function incidentsOfDay<
  T extends Pick<AiIncident, "startedAt" | "updatedAt" | "resolvedAt">,
>(incidents: readonly T[], date: string): T[] {
  const from = Date.parse(`${date}T00:00:00.000Z`);
  return incidents.filter(
    ({ startedAt, updatedAt, resolvedAt }) =>
      Date.parse(startedAt ?? updatedAt) < from + DAY_MS &&
      (resolvedAt === null || Date.parse(resolvedAt) >= from),
  );
}

/** Last days, oldest first. A day before the feed's first entry has no data. */
export function aiDays(
  incidents: readonly AiIncident[],
  coveredFrom: string | null,
  now: Date,
): AiDay[] {
  return historyDates(now, AI_HISTORY_DAYS).map((date) => {
    const from = Date.parse(`${date}T00:00:00.000Z`);
    const hits = incidentsOfDay(incidents, date);
    if (hits.length > 0) {
      return { date, state: severity(hits.some(({ outage }) => outage)) };
    }
    const covered =
      coveredFrom !== null && Date.parse(coveredFrom) < from + DAY_MS;
    return {
      date,
      state: covered ? ComponentState.OPERATIONAL : ComponentState.NO_DATA,
    };
  });
}

/** Incidents of the shown days, and every open one. */
export function shownIncidents(
  incidents: readonly AiIncident[],
  now: Date,
): AiIncident[] {
  const from = Date.parse(
    `${historyDates(now, AI_HISTORY_DAYS)[0]}T00:00:00.000Z`,
  );
  return incidents
    .filter(
      ({ resolvedAt }) => resolvedAt === null || Date.parse(resolvedAt) >= from,
    )
    .slice(0, MAX_INCIDENTS);
}

/** Last successful answer per model id, epoch ms. */
export type AnswerTimes = ReadonlyMap<string, number>;

/** In whole classes only: exact times would tell how much we send to whom. */
export function answeredWithinHours(
  facts: readonly Pick<ModelFacts, "id" | "labName">[],
  labName: string,
  answers: AnswerTimes,
  now: Date,
): 1 | 24 | null {
  const last = Math.max(
    0,
    ...facts
      .filter((model) => model.labName === labName)
      .map((model) => answers.get(model.id) ?? 0),
  );
  const age = now.getTime() - last;
  return age <= HOUR_MS ? 1 : age <= DAY_MS ? 24 : null;
}

export interface Alternative {
  model: ModelFacts;
  /** A model of the same maker that answered here since the problem began. */
  sameMaker: boolean;
  answeredWithinHours: 1 | 24;
}

/** Everyday chat work: text and pictures, tools, code, analysis. */
function doesTheSameJob(model: ModelFacts): boolean {
  return (
    !model.isLegacy &&
    model.supportsTools &&
    model.content !== ContentLevel.UNCENSORED &&
    (model.intelligence === IntelligenceLevel.SMART ||
      model.intelligence === IntelligenceLevel.BRILLIANT) &&
    model.inputs.includes("image") &&
    model.strengths.includes(ModelUtility.CODING) &&
    model.strengths.includes(ModelUtility.ANALYSIS)
  );
}

function cheapest(models: readonly ModelFacts[]): ModelFacts | undefined {
  return models.toSorted(
    (a, b) => a.creditsPerMessage - b.creditsPerMessage,
  )[0];
}

/**
 * The model to offer instead: proven by an answer here, never by its listing.
 * First the same maker's, when one answered after the problem began. Then the
 * cheapest of a maker without a reported problem, so that free credits last,
 * and one that answered within the hour before one that answered today.
 * Nobody is sent into a chat that has not answered anyone for an hour.
 */
export function pickAlternative(input: {
  facts: readonly ModelFacts[];
  labName: string;
  /** Start of the open problem, null without one or when unknown. */
  problemSince: string | null;
  hasProblem: boolean;
  troubledLabs: ReadonlySet<string>;
  answers: AnswerTimes;
  now: Date;
}): Alternative | null {
  const { facts, labName, problemSince, hasProblem, answers, now } = input;
  const newest = Math.max(0, ...answers.values());
  if (now.getTime() - newest > HOUR_MS) {
    return null;
  }
  const able = facts.filter(doesTheSameJob);
  if (hasProblem && problemSince !== null) {
    const since = Date.parse(problemSince);
    const own = cheapest(
      able.filter(
        (model) =>
          model.labName === labName && (answers.get(model.id) ?? 0) > since,
      ),
    );
    if (own) {
      const age = now.getTime() - (answers.get(own.id) ?? 0);
      return {
        model: own,
        sameMaker: true,
        answeredWithinHours: age <= HOUR_MS ? 1 : 24,
      };
    }
  }
  const others = able.filter(
    (model) =>
      model.labName !== labName && !input.troubledLabs.has(model.labName),
  );
  for (const hours of [1, 24] as const) {
    const other = cheapest(
      others.filter(
        (model) =>
          now.getTime() - (answers.get(model.id) ?? 0) <= hours * HOUR_MS,
      ),
    );
    if (other) {
      return { model: other, sameMaker: false, answeredWithinHours: hours };
    }
  }
  return null;
}
