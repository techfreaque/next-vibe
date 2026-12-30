/**
 * What a hoster announces on its status page, in the format of Statuspage's
 * public `summary.json`. Emergency work appears there as an incident, planned
 * work as a scheduled maintenance, so both count.
 */

import { z } from "zod";

export const hosterNoticeSchema = z.object({
  name: z.string(),
  startsAt: z.string().datetime(),
  /** Null while the hoster names no end. */
  endsAt: z.string().datetime().nullable(),
  started: z.boolean(),
});

export type HosterNotice = z.infer<typeof hosterNoticeSchema>;

const announcementSchema = z.object({
  name: z.string(),
  status: z.string(),
  components: z.array(z.object({ name: z.string() })).default([]),
  incident_updates: z.array(z.object({ body: z.string() })).default([]),
});

export const hosterSummarySchema = z.object({
  incidents: z.array(
    announcementSchema.extend({
      created_at: z.string().datetime({ offset: true }),
    }),
  ),
  scheduled_maintenances: z.array(
    announcementSchema.extend({
      scheduled_for: z.string().datetime({ offset: true }),
      scheduled_until: z.string().datetime({ offset: true }).nullable(),
    }),
  ),
});

const CLOSED = new Set(["resolved", "postmortem", "completed"]);

/** A rollout drains one node after the other for about this long. */
const ROLLOUT_WINDOW_MS = 2 * 60 * 60 * 1000;

const utc = (value: string): string => new Date(value).toISOString();

/**
 * Open and planned work, the earliest first. `match` is tested against the
 * name, the components and all updates of an announcement: a status page
 * covers every product of the hoster.
 */
export function hosterNotices(
  summary: z.infer<typeof hosterSummarySchema>,
  match: RegExp | null,
  now: number,
): HosterNotice[] {
  const concerns = (item: z.infer<typeof announcementSchema>): boolean =>
    !CLOSED.has(item.status) &&
    (!match ||
      match.test(
        [
          item.name,
          ...item.components.map(({ name }) => name),
          ...item.incident_updates.map(({ body }) => body),
        ].join("\n"),
      ));
  const incidents = summary.incidents.filter(concerns).map((incident) => ({
    name: incident.name,
    startsAt: utc(incident.created_at),
    endsAt: null,
    started: true,
  }));
  const planned = summary.scheduled_maintenances
    .filter(concerns)
    .map((work) => ({
      name: work.name,
      startsAt: utc(work.scheduled_for),
      endsAt: work.scheduled_until && utc(work.scheduled_until),
      started:
        work.status !== "scheduled" || Date.parse(work.scheduled_for) <= now,
      // Never started and already over: the hoster forgot to close it.
      missed:
        work.status === "scheduled" &&
        work.scheduled_until !== null &&
        Date.parse(work.scheduled_until) <= now,
    }))
    .filter(({ missed }) => !missed)
    .map(({ name, startsAt, endsAt, started }) => ({
      name,
      startsAt,
      endsAt,
      started,
    }));
  return [...incidents, ...planned].toSorted((left, right) =>
    left.startsAt.localeCompare(right.startsAt),
  );
}

/** The notices during which no node may leave rotation. */
export function blockingNotices(
  notices: HosterNotice[],
  now: number,
): HosterNotice[] {
  return notices.filter(
    ({ started, startsAt }) =>
      started || Date.parse(startsAt) <= now + ROLLOUT_WINDOW_MS,
  );
}
