/**
 * The page's own count of connections and requests that never arrived. The hub
 * cannot see those, so the page's next answered request carries them in a
 * header. No extra request, nothing about the person.
 */

import {
  type LineLoss,
  type LineMoment,
  type LineSend,
  type LossKey,
  MAX_LOSSES_PER_REPORT,
} from "./line-names";
import { pageLifecycle } from "./page-lifecycle";

/** This long after the page began or came back, its requests belong to that. */
const MOMENT_MS = 10_000;

export function lineMoment(now = Date.now()): LineMoment {
  const lifecycle = pageLifecycle();
  const returnedAt = Math.max(
    lifecycle.lastEventAt("visible") ?? 0,
    lifecycle.lastEventAt("online") ?? 0,
    lifecycle.lastPageRestoreAt() ?? 0,
    lifecycle.lastWakeAt() ?? 0,
  );
  if (now - returnedAt <= MOMENT_MS) {
    return "resume";
  }
  return now - performance.timeOrigin <= MOMENT_MS ? "first" : "steady";
}

const losses = new Map<LossKey, number>();
let carried: ReadonlyMap<LossKey, number> | null = null;

export function countLineLoss(loss: LineLoss, moment = lineMoment()): void {
  const key: LossKey = `${loss}.${moment}`;
  losses.set(key, (losses.get(key) ?? 0) + 1);
}

export interface LineReport {
  header: string;
  /** Once per report: an unanswered one leaves its losses to the next. */
  settle: (answered: boolean) => void;
}

/** The header of one request. Only one request at a time carries the losses. */
export function lineReport(send: LineSend): LineReport {
  const name = `${send}.${lineMoment()}`;
  if (carried !== null || losses.size === 0) {
    return { header: name, settle: () => undefined };
  }
  const mine = new Map(
    [...losses].map(([key, count]): [LossKey, number] => [
      key,
      Math.min(count, MAX_LOSSES_PER_REPORT),
    ]),
  );
  carried = mine;
  return {
    header: `${name};${[...mine].map(([key, count]) => `${key}=${count}`).join(",")}`,
    settle: (answered): void => {
      if (carried !== mine) {
        return;
      }
      carried = null;
      if (!answered) {
        return;
      }
      for (const [key, count] of mine) {
        const left = (losses.get(key) ?? 0) - count;
        if (left > 0) {
          losses.set(key, left);
        } else {
          losses.delete(key);
        }
      }
    },
  };
}

export function resetLineTallyForTest(): void {
  losses.clear();
  carried = null;
}
