/**
 * A chat message on its way: until the server has it, the page must not look
 * as if the AI worked on it.
 *
 * A connection that dies unnoticed swallows the request for a minute and more
 * before the browser reports it. So a send without an answer asks our hub a
 * small question over the same HTTP connection. If that stays unanswered too,
 * the thread says that the message has not arrived yet, until this message is
 * confirmed: a line that answers again proves nothing about a request that
 * still hangs on the dead connection. The browser may never report that one,
 * so each question names it: a hub that answers and has not seen it twice in a
 * row means that it is lost, and the send starts a new copy. A hub that has the
 * whole message while no answer comes may have lost that answer on the way back.
 */

import { pageLifecycle } from "next-vibe/logger/page-lifecycle";
import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";

import {
  askHubOnPageConnection,
  type HubAnswer,
} from "../../../../realtime/client/line-check";

/** A healthy send is confirmed well within this. */
const FIRST_QUESTION_AFTER_MS = 5_000;
const QUESTION_GAP_MS = 3_000;
/** A small question that takes longer is on a dead connection. */
export const QUESTION_TIMEOUT_MS = 4_000;

type Answer = Pick<HubAnswer, "answered" | "requestArrived">;

/**
 * What the questions said until the message was given back: a hub that
 * answered all along had the line and still missed the message.
 */
export type GivenBackEvidence = {
  questionsAsked: number;
  questionsAnswered: number;
  lastAnsweredMsAgo: number | null;
  lastArrival: Answer["requestArrived"];
};

/** A closed laptop or a phone in a pocket runs no page, visible or not. */
function sleptMs(from: number, to: number): number {
  const lifecycle = pageLifecycle();
  lifecycle.checkDeviceSleep();
  return lifecycle.deviceSleptMs(from, to);
}

/** Watches one send until the returned function is called. */
export function watchUnconfirmedSend({
  onLineDead,
  requestId = () => null,
  onRequestLost = () => undefined,
  giveUpAfterMs = () => Infinity,
  onGiveUp = () => undefined,
  onStuck = () => undefined,
  onAnswerMissing = () => undefined,
  isConfirmed = () => false,
  isWatched = () => getVisibilityState() !== "hidden" && isOnline(),
  asleepMs = sleptMs,
  ask = askHubOnPageConnection,
}: {
  /** Called once. */
  onLineDead: () => void;
  /** The copy that is on its way now. */
  requestId?: () => string | null;
  /** This copy never reached the server and never will. */
  onRequestLost?: (requestId: string) => void;
  /**
   * Time in view of the person and online without any sign of the message. A
   * phone without a line can send nothing: it gets its chance when the line is
   * back (prod q1ojyO_MqdNsI6Z1: given back 4.5 s after 82 s offline). Read
   * once, and only when a message has no quick answer.
   */
  giveUpAfterMs?: () => number;
  /** Called once; the watch is over. */
  onGiveUp?: (evidence: GivenBackEvidence) => void;
  /**
   * As long without a sign, but an earlier copy did reach the server, perhaps
   * only in part: nothing is given up, the person decides. Called once.
   */
  onStuck?: () => void;
  /**
   * The server has the whole message, and neither its answer nor the message
   * itself reached this page. Called again at growing distances: the server may
   * still work on it.
   */
  onAnswerMissing?: () => void;
  /** The server's copy of the message, or its answer, reached this page. */
  isConfirmed?: () => boolean;
  isWatched?: () => boolean;
  /** How much of this span the device slept. */
  asleepMs?: (from: number, to: number) => number;
  ask?: (timeoutMs: number, requestId: string | null) => Promise<Answer>;
}): () => void {
  let ended = false;
  let saidDead = false;
  let saidStuck = false;
  let unseen: string | null = null;
  let begun = false;
  let whole = false;
  let wholeAnswers = 0;
  let giveUpLimitMs: number | null = null;
  let withoutSignMs = 0;
  let watchedSinceAnswerMs = 0;
  let questionsAsked = 0;
  let questionsAnswered = 0;
  let lastAnsweredAt: number | null = null;
  let lastArrival: Answer["requestArrived"] = null;
  let watched = isWatched();
  let lastAt = Date.now();
  let timer: ReturnType<typeof setTimeout>;
  const recordWatched = (): void => {
    const now = Date.now();
    if (watched) {
      watchedSinceAnswerMs += Math.max(0, now - lastAt - asleepMs(lastAt, now));
    }
    lastAt = now;
    watched = isWatched();
  };
  // A probe that finishes after the tab returns may have waited in the background.
  const stopListening = [
    addDocumentListener("visibilitychange", recordWatched),
    addWindowListener("online", recordWatched),
    addWindowListener("offline", recordWatched),
  ];
  const end = (): void => {
    ended = true;
    clearTimeout(timer);
    for (const stop of stopListening) {
      stop();
    }
  };
  /** Counts the watched time in which nothing says that the message got through. */
  const isTimeOver = (noSign: boolean): boolean => {
    recordWatched();
    if (noSign) {
      withoutSignMs += watchedSinceAnswerMs;
    }
    watchedSinceAnswerMs = 0;
    // Once a whole copy got through the server has the message: its answer may
    // take as long as it takes, and "not delivered" would be untrue.
    whole ||= isConfirmed();
    giveUpLimitMs ??= giveUpAfterMs();
    const isLong = watched && withoutSignMs >= giveUpLimitMs;
    if (isLong && begun && !whole && !saidStuck) {
      saidStuck = true;
      onStuck();
    }
    return isLong && !begun && !whole;
  };
  const heard = (answer: Answer, asked: string | null): void => {
    if (!answer.answered) {
      unseen = null;
      if (!saidDead && !whole) {
        saidDead = true;
        onLineDead();
      }
    } else if (asked === null || answer.requestArrived !== "no") {
      unseen = null;
    } else if (unseen === asked) {
      unseen = null;
      onRequestLost(asked);
    } else {
      unseen = asked;
    }
  };
  const askLater = (ms: number): void => {
    timer = setTimeout(() => {
      const asked = requestId();
      questionsAsked++;
      void ask(QUESTION_TIMEOUT_MS, asked).then((answer) => {
        if (!ended) {
          if (answer.answered) {
            questionsAnswered++;
            lastAnsweredAt = Date.now();
            lastArrival = answer.requestArrived;
          }
          whole ||= answer.requestArrived === "whole";
          begun ||= whole || answer.requestArrived === "begun";
          const isUnderWay =
            answer.answered &&
            (answer.requestArrived === "whole" ||
              answer.requestArrived === null);
          if (isTimeOver(!isUnderWay)) {
            end();
            onGiveUp({
              questionsAsked,
              questionsAnswered,
              lastAnsweredMsAgo:
                lastAnsweredAt === null ? null : Date.now() - lastAnsweredAt,
              lastArrival,
            });
            return undefined;
          }
          if (answer.requestArrived === "whole" && !isConfirmed()) {
            wholeAnswers++;
            // The 2nd, 4th, 8th ... time.
            if (wholeAnswers > 1 && Number.isInteger(Math.log2(wholeAnswers))) {
              onAnswerMissing();
            }
          }
          // A new copy went out meanwhile: this answer is about the old one.
          if (requestId() === asked) {
            heard(answer, asked);
          }
          askLater(QUESTION_GAP_MS);
        }
        return undefined;
      });
    }, ms);
  };
  askLater(FIRST_QUESTION_AFTER_MS);
  return end;
}
