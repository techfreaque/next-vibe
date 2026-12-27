/**
 * Runs a keyed user action (usesIdempotencyKey) once per owner + key.
 *
 * The browser sends one idempotency key per action and repeats it on every
 * resend (callApi). The first attempt claims the key (one indexed insert)
 * and runs; a repeat waits for that run and gets its stored answer, so a send
 * that was lost on the network can be resent without a second run or charge.
 * Expired rows go in batches through the cleanup task, never on the request
 * path. Never throws: a database failure is reported as `unavailable` and the
 * caller refuses the request with a retryable error rather than risk running
 * the action twice.
 */

import "server-only";

import { and, eq, isNull, or } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import type { CountryLanguage } from "../../i18n/core/config";
import { scopedTranslation as sharedScopedTranslation } from "../../i18n/shared";
import { parseError } from "../../utils/parse-error";
import { errorResponseSchema } from "../error-response.schema";
import { validateResponseData } from "../request-validator";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "../response.schema";
import {
  IDEMPOTENCY_KEY_HEADER_NAME,
  IDEMPOTENT_ABANDONED_MS,
  IDEMPOTENT_POLL_MS,
} from "./constants";
import { idempotentRequests } from "./db";

export type IdempotentClaim =
  /** This attempt owns the action: run it, then settle or release. */
  | { kind: "claimed"; id: string }
  /** An earlier attempt of the same action finished: answer with this. */
  | { kind: "replay"; response: string }
  /** An earlier attempt finished with an answer that was not stored. */
  | { kind: "already-ran" }
  /**
   * The repeat's own HTTP caller hung up while the first attempt was still
   * running: nobody is left to answer. The first attempt keeps running and
   * stores its answer for the next repeat.
   */
  | { kind: "caller-left"; waitedMs: number }
  /** The claim could not be read or written. */
  | { kind: "unavailable"; error: string };

// A UUID, or mintRequestId's fallback where crypto.randomUUID is missing.
const KEY_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

/** The idempotency key a browser sent, or null (absent or malformed). */
export function readIdempotencyKey(
  headers: { get: (name: string) => string | null } | undefined,
): string | null {
  const key = headers?.get(IDEMPOTENCY_KEY_HEADER_NAME) ?? null;
  return key !== null && KEY_PATTERN.test(key) ? key : null;
}

function ownerColumns(
  user: JwtPayloadType,
): { userId: string; leadId: null } | { userId: null; leadId: string } {
  return user.isPublic
    ? { userId: null, leadId: user.leadId }
    : { userId: user.id, leadId: null };
}

function ownerMatch(user: JwtPayloadType): ReturnType<typeof eq> {
  return user.isPublic
    ? eq(idempotentRequests.leadId, user.leadId)
    : eq(idempotentRequests.userId, user.id);
}

async function readClaim(
  user: JwtPayloadType,
  endpoint: string,
  key: string,
): Promise<
  | {
      id: string;
      status: "running" | "settled";
      response: string | null;
      createdAt: Date;
    }
  | undefined
> {
  const [row] = await db
    .select({
      id: idempotentRequests.id,
      status: idempotentRequests.status,
      response: idempotentRequests.response,
      createdAt: idempotentRequests.createdAt,
    })
    .from(idempotentRequests)
    .where(
      and(
        ownerMatch(user),
        eq(idempotentRequests.endpoint, endpoint),
        eq(idempotentRequests.idempotencyKey, key),
      ),
    );
  return row;
}

function sleep(ms: number, signal: AbortSignal | undefined): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(done, ms);
    function done(): void {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    }
    signal?.addEventListener("abort", done, { once: true });
  });
}

export class IdempotentRequestRepository {
  /**
   * Claim the action, or wait for the attempt that holds it and return its
   * answer. The wait lasts as long as the first attempt can still be running:
   * the endpoint's own handler deadline (`runBoundMs`), or for an endpoint
   * without one (timeoutMs: 0, media generation) until its claim is
   * abandoned. A first attempt past that bound died without storing an
   * answer: its claim is taken over and this attempt runs. `signal` (the
   * repeat's HTTP caller) ends the wait when that caller hangs up. Prod
   * pVeMEQnNCDuLoj3E 12-19: an iOS image generation's resend arrived at
   * +25 s of a 40 s run; its caller left 5 s later and got nothing.
   */
  static async claim(params: {
    user: JwtPayloadType;
    endpoint: string;
    key: string;
    logger: EndpointLogger;
    runBoundMs: number | null;
    signal?: AbortSignal;
    pollMs?: number;
    /** Keep an ambiguous claim when the action may already have started. */
    takeover?: false;
  }): Promise<IdempotentClaim> {
    const { user, endpoint, key, logger, signal } = params;
    const pollMs = params.pollMs ?? IDEMPOTENT_POLL_MS;
    // One poll of slack lets a first attempt stopped by its own deadline
    // store that answer before a repeat counts it as dead.
    const deadAfterMs = (params.runBoundMs ?? IDEMPOTENT_ABANDONED_MS) + pollMs;
    try {
      const [inserted] = await db
        .insert(idempotentRequests)
        .values({
          ...ownerColumns(user),
          endpoint,
          idempotencyKey: key,
          status: "running",
        })
        .onConflictDoNothing()
        .returning({ id: idempotentRequests.id });
      if (inserted) {
        return { kind: "claimed", id: inserted.id };
      }
      const waitStartedAt = Date.now();
      for (;;) {
        const existing = await readClaim(user, endpoint, key);
        if (existing === undefined) {
          // Deleted by retention between the insert and the read: claim anew.
          return await IdempotentRequestRepository.claim(params);
        }
        if (existing.status === "settled" && existing.response === null) {
          logger.info("Idempotent request repeat of an action that ran", {
            endpoint,
            waitedMs: Date.now() - waitStartedAt,
          });
          return { kind: "already-ran" };
        }
        if (existing.status === "settled" && existing.response !== null) {
          logger.info("Idempotent request answered from its first attempt", {
            endpoint,
            waitedMs: Date.now() - waitStartedAt,
          });
          return { kind: "replay", response: existing.response };
        }
        if (signal?.aborted) {
          return { kind: "caller-left", waitedMs: Date.now() - waitStartedAt };
        }
        if (Date.now() - existing.createdAt.getTime() >= deadAfterMs) {
          if (params.takeover === false) {
            return { kind: "already-ran" };
          }
          // The first attempt outlived its own bound without an answer: it
          // died. Free its claim (only if it is still that dead claim) and
          // run this attempt in its place.
          const freed = await db
            .delete(idempotentRequests)
            .where(
              and(
                eq(idempotentRequests.id, existing.id),
                eq(idempotentRequests.status, "running"),
              ),
            )
            .returning({ id: idempotentRequests.id });
          logger.error("Idempotent request first attempt died; repeat runs", {
            endpoint,
            claimAgeMs: Date.now() - existing.createdAt.getTime(),
            runBoundMs: params.runBoundMs,
            freed: freed.length > 0,
          });
          return await IdempotentRequestRepository.claim(params);
        }
        await sleep(pollMs, signal);
      }
    } catch (error) {
      return { kind: "unavailable", error: parseError(error).message };
    }
  }

  /** Store the first attempt's answer for its repeats. */
  static async settle(
    id: string,
    response: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .update(idempotentRequests)
        .set({ status: "settled", response, settledAt: new Date() })
        .where(eq(idempotentRequests.id, id));
    } catch (error) {
      logger.error("Idempotent request answer could not be stored", {
        claimId: id,
        error: parseError(error).message,
      });
    }
  }

  /**
   * Mark the action done without its answer (a file, a stream, or an answer
   * over IDEMPOTENT_MAX_STORED_ANSWER_CHARS): a repeat gets "already ran"
   * instead of a second run.
   */
  static async settleWithoutAnswer(
    id: string,
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      await db
        .update(idempotentRequests)
        .set({ status: "settled", response: null, settledAt: new Date() })
        .where(eq(idempotentRequests.id, id));
    } catch (error) {
      logger.error("Idempotent request completion could not be stored", {
        claimId: id,
        error: parseError(error).message,
      });
    }
  }

  /** Free the key: the answer cannot be replayed (a file or a stream). */
  static async release(id: string, logger: EndpointLogger): Promise<void> {
    try {
      await db
        .delete(idempotentRequests)
        .where(
          and(
            eq(idempotentRequests.id, id),
            or(
              eq(idempotentRequests.status, "running"),
              isNull(idempotentRequests.response),
            ),
          ),
        );
    } catch (error) {
      logger.error("Idempotent request claim could not be released", {
        claimId: id,
        error: parseError(error).message,
      });
    }
  }
}

const storedAnswerSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("success"),
    data: z.json(),
    isErrorResponse: z.literal(true).optional(),
  }),
  z.object({ kind: z.literal("error"), error: z.json() }),
]);

/**
 * The first attempt's answer as stored text, or null when it has no wire
 * form (a failure the error envelope does not describe).
 */
export function serializeIdempotentAnswer<TData>(
  result: ResponseType<TData>,
): string | null {
  if (result.success) {
    return JSON.stringify({
      kind: "success",
      data: result.data,
      ...(result.isErrorResponse && { isErrorResponse: true }),
    });
  }
  // Only the wire envelope: internal fields (cause, expected) stay here.
  const wire = errorResponseSchema.safeParse(result);
  return wire.success
    ? JSON.stringify({ kind: "error", error: wire.data })
    : null;
}

/** The stored answer, revalidated against the endpoint's response schema. */
export function replayIdempotentAnswer<TData>(params: {
  raw: string;
  responseSchema: z.ZodType<TData>;
  logger: EndpointLogger;
  locale: CountryLanguage;
  platform: Platform;
  endpoint: string;
}): ResponseType<TData> {
  const { raw, responseSchema, logger, locale, platform, endpoint } = params;
  const { t } = sharedScopedTranslation.scopedT(locale);
  const invalid = (reason: string): ResponseType<TData> => {
    logger.error("Idempotent request answer could not be replayed", {
      endpoint,
      reason,
    });
    return fail({
      message: t("errorTypes.internal_error"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  };
  let stored: z.infer<typeof storedAnswerSchema>;
  try {
    const parsed = storedAnswerSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return invalid(parsed.error.message);
    }
    stored = parsed.data;
  } catch (error) {
    return invalid(parseError(error).message);
  }
  if (stored.kind === "error") {
    const wire = errorResponseSchema.safeParse(stored.error);
    return wire.success ? wire.data : invalid(wire.error.message);
  }
  const data = validateResponseData(
    stored.data,
    responseSchema,
    logger,
    locale,
    platform,
    endpoint,
  );
  if (!data.success) {
    return data;
  }
  return stored.isErrorResponse
    ? { success: true, data: data.data, isErrorResponse: true }
    : data;
}
