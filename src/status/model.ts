/**
 * Status page arithmetic, pure: daily uptime per component from probe slots,
 * the current state with incident overrides, and the overall state.
 *
 * Probes run every 5 minutes; uptime counts 10-minute slots so cron jitter
 * never reads as an outage. The platform is down in every slot without any
 * probe (an outage also stops the probe); other components are judged only
 * in slots where they were probed.
 */

import {
  ComponentState,
  type ComponentStateValue,
  IncidentImpact,
  type IncidentImpactValue,
  StatusComponent,
  type StatusComponentValue,
} from "./enum";

export const SLOT_MINUTES = 10;
const SLOT_MS = SLOT_MINUTES * 60_000;
const DAY_MS = 86_400_000;
export const HISTORY_DAYS = 90;
/** A day with at least this share of down slots shows as down. */
const DOWN_DAY_SHARE = 0.05;

/** Slot counts of one component on one UTC day. */
export interface DaySlots {
  component: StatusComponentValue;
  /** UTC date, YYYY-MM-DD. */
  date: string;
  /** Distinct slots with at least one probe. */
  slots: number;
  /** Distinct slots with a probe that found the component down. */
  downSlots: number;
  /** Distinct slots with a degraded (but not down) probe. */
  degradedSlots: number;
}

export interface DayStatus {
  date: string;
  state: ComponentStateValue;
  /** Percent of the day's judged time the component was up; null without data. */
  uptime: number | null;
}

export interface ComponentHistory {
  component: StatusComponentValue;
  days: DayStatus[];
  /** Percent over the whole history window; null without data. */
  uptime: number | null;
}

function utcDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayStart(date: string): number {
  return Date.parse(`${date}T00:00:00.000Z`);
}

/** Last `days` UTC dates up to today, oldest first. */
export function historyDates(now: Date, days: number = HISTORY_DAYS): string[] {
  const today = dayStart(utcDay(now));
  return [...Array.from({ length: days }).keys()].map((index) =>
    utcDay(new Date(today - (days - 1 - index) * DAY_MS)),
  );
}

/**
 * Slots the platform should have been probed in on `date`: from the first
 * probe ever (or midnight) to the last finished slot (or the day's end).
 */
export function expectedPlatformSlots(
  date: string,
  firstCheckAt: Date | null,
  now: Date,
): number {
  if (!firstCheckAt) {
    return 0;
  }
  const start = Math.max(
    dayStart(date),
    Math.ceil(firstCheckAt.getTime() / SLOT_MS) * SLOT_MS,
  );
  const end = Math.min(
    dayStart(date) + DAY_MS,
    Math.floor(now.getTime() / SLOT_MS) * SLOT_MS,
  );
  return Math.max(0, Math.floor((end - start) / SLOT_MS));
}

function percent(up: number, total: number): number {
  return Math.round((up / total) * 10_000) / 100;
}

interface Judged {
  total: number;
  down: number;
  degraded: number;
}

function judgeDay(
  component: StatusComponentValue,
  sample: DaySlots | undefined,
  expectedPlatform: number,
): Judged {
  const slots = sample?.slots ?? 0;
  const down = sample?.downSlots ?? 0;
  const degraded = sample?.degradedSlots ?? 0;
  if (component === StatusComponent.PLATFORM) {
    const total = Math.max(expectedPlatform, slots);
    return { total, down: Math.min(total, total - slots + down), degraded };
  }
  return { total: slots, down, degraded };
}

function dayState(judged: Judged): ComponentStateValue {
  if (judged.total <= 0) {
    return ComponentState.NO_DATA;
  }
  if (judged.down / judged.total >= DOWN_DAY_SHARE) {
    return ComponentState.DOWN;
  }
  if (judged.down > 0 || judged.degraded > 0) {
    return ComponentState.DEGRADED;
  }
  return ComponentState.OPERATIONAL;
}

/** Day bars and window uptime per component. */
export function buildHistory({
  components,
  samples,
  firstCheckAt,
  now,
  days = HISTORY_DAYS,
}: {
  components: readonly StatusComponentValue[];
  samples: readonly DaySlots[];
  firstCheckAt: Date | null;
  now: Date;
  days?: number;
}): ComponentHistory[] {
  const dates = historyDates(now, days);
  const byKey = new Map(
    samples.map((sample) => [`${sample.component}|${sample.date}`, sample]),
  );
  return components.map((component) => {
    let total = 0;
    let down = 0;
    const dayRows = dates.map((date): DayStatus => {
      const judged = judgeDay(
        component,
        byKey.get(`${component}|${date}`),
        expectedPlatformSlots(date, firstCheckAt, now),
      );
      total += judged.total;
      down += judged.down;
      return {
        date,
        state: dayState(judged),
        uptime:
          judged.total > 0
            ? percent(judged.total - judged.down, judged.total)
            : null,
      };
    });
    return {
      component,
      days: dayRows,
      uptime: total > 0 ? percent(total - down, total) : null,
    };
  });
}

export interface ActiveIncidentImpact {
  impact: IncidentImpactValue;
  components: readonly StatusComponentValue[];
}

const SEVERITY: Record<ComponentStateValue, number> = {
  [ComponentState.NO_DATA]: 0,
  [ComponentState.OPERATIONAL]: 1,
  [ComponentState.MAINTENANCE]: 2,
  [ComponentState.DEGRADED]: 3,
  [ComponentState.DOWN]: 4,
};

const IMPACT_STATE: Record<IncidentImpactValue, ComponentStateValue> = {
  [IncidentImpact.MINOR]: ComponentState.DEGRADED,
  [IncidentImpact.MAJOR]: ComponentState.DOWN,
  [IncidentImpact.MAINTENANCE]: ComponentState.MAINTENANCE,
};

export function worstState(
  states: readonly ComponentStateValue[],
): ComponentStateValue {
  return states.reduce<ComponentStateValue>(
    (worst, state) => (SEVERITY[state] > SEVERITY[worst] ? state : worst),
    ComponentState.NO_DATA,
  );
}

/**
 * Current state of a component: the latest probe, raised by any active
 * incident that names the component (an admin's word beats a green probe).
 */
export function currentState(
  component: StatusComponentValue,
  probed: ComponentStateValue,
  incidents: readonly ActiveIncidentImpact[],
): ComponentStateValue {
  const fromIncidents = incidents
    .filter((incident) => incident.components.includes(component))
    .map((incident) => IMPACT_STATE[incident.impact]);
  if (fromIncidents.length === 0) {
    return probed;
  }
  const incidentState = worstState(fromIncidents);
  // Maintenance explains a probe failure; a worse incident wins over a probe.
  if (incidentState === ComponentState.MAINTENANCE) {
    return ComponentState.MAINTENANCE;
  }
  return worstState([probed, incidentState]);
}

/** Overall line on top of the page: the worst component, NO_DATA ignored. */
export function overallState(
  states: readonly ComponentStateValue[],
): ComponentStateValue {
  const worst = worstState(states);
  return worst === ComponentState.NO_DATA ? ComponentState.OPERATIONAL : worst;
}

/** AI chat probe: share of failed turns in the window. */
export const AI_WINDOW_MINUTES = 30;
export const AI_MIN_TURNS = 8;
export function aiChatState(
  turns: number,
  failures: number,
): ComponentStateValue | null {
  const total = turns + failures;
  if (total < AI_MIN_TURNS) {
    return null;
  }
  const share = failures / total;
  if (share >= 0.75) {
    return ComponentState.DOWN;
  }
  if (share >= 0.25) {
    return ComponentState.DEGRADED;
  }
  return ComponentState.OPERATIONAL;
}

/** Database probe: a slow answer is degraded. */
export const DB_SLOW_MS = 1500;
export function databaseState(latencyMs: number | null): ComponentStateValue {
  if (latencyMs === null) {
    return ComponentState.DOWN;
  }
  return latencyMs >= DB_SLOW_MS
    ? ComponentState.DEGRADED
    : ComponentState.OPERATIONAL;
}
