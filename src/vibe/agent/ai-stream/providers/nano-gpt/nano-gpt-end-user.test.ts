/**
 * NanoGPT gets the hashed end user, and a safety hold on one end user stays
 * with that user. The refusal body is the recorded one (prod 2026-12-12 02:00,
 * 403 account_temporarily_restricted, Claude). NanoGPT documents no shape for
 * a hold on one end user, so the same body must work for both cases.
 */

import { generateText } from "ai";
import { afterEach, beforeEach, expect, it, mock, spyOn } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import {
  activeProviderFamilyHold,
  activeProviderFamilyRouteHolds,
  clearRouteStalls,
} from "../routing/route-stall-breaker";
import { isProviderFailureLogged } from "../wire/provider-failure-receipt";
import { createNanoGPT } from "./nano-gpt";

const MODEL = "anthropic/claude-sonnet-5.5";
const FIRST = "a".repeat(64);
const SECOND = "b".repeat(64);
const THIRD = "c".repeat(64);

function stamp(hours: number): string {
  return new Date(Date.now() + hours * 3_600_000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ");
}

function refusal(end: string | null): Response {
  return Response.json(
    {
      error: {
        message: `Access to Claude (Anthropic) is temporarily restricted for this account because of content policy violations.${end ? ` Current restriction ends at ${end} UTC.` : ""} Other model families are not affected by this restriction. Choose a model outside the affected family in the model picker, or change the model ID in your API request. For help or an appeal, visit https://nano-gpt.com/support and include error reference: account_temporarily_restricted.`,
        type: "permission_error",
        code: "account_temporarily_restricted",
      },
    },
    { status: 403, statusText: "Forbidden" },
  );
}

function answer(): Response {
  return Response.json({
    id: "fixture",
    object: "chat.completion",
    created: 1,
    model: MODEL,
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: "Hello." },
        finish_reason: "stop",
      },
    ],
    usage: { prompt_tokens: 10, completion_tokens: 2, total_tokens: 12 },
  });
}

/** NanoGPT as one account: `paused` maps an end user to its stated end. */
function nano(paused: ReadonlyMap<string | null, string | null>) {
  const seen: (string | null)[] = [];
  const logger = createEndpointLogger(false, "en-GLOBAL");
  spyOn(logger, "info").mockImplementation(() => undefined);
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const fetchImpl = Object.assign(
    mock(async (...[, init]: [RequestInfo | URL, RequestInit?]) => {
      const user = new Headers(init?.headers).get("x-end-user-id");
      seen.push(user);
      const end = paused.get(user);
      return end === undefined ? answer() : refusal(end);
    }),
    { preconnect: fetch.preconnect },
  );
  return {
    seen,
    errors,
    logger,
    fetchImpl,
    ask: (endUserId?: string) =>
      generateText({
        model: createNanoGPT(
          logger,
          fetchImpl,
          undefined,
          undefined,
          undefined,
          false,
          endUserId,
        ).chat(MODEL),
        prompt: "Offline fixture",
      }).then(
        ({ text }) => text,
        (error: Error) => error,
      ),
  };
}

beforeEach(clearRouteStalls);
afterEach(clearRouteStalls);

it("names the end user in the header, never in the body", async () => {
  const api = nano(new Map());
  expect(await api.ask(FIRST)).toBe("Hello.");
  expect(await api.ask()).toBe("Hello.");
  expect(api.seen).toEqual([FIRST, null]);
  expect(String(api.fetchImpl.mock.calls[0]?.[1]?.body)).not.toContain(FIRST);
});

it("keeps the family open for everyone else when one end user is paused", async () => {
  const api = nano(new Map([[FIRST, stamp(22)]]));
  const refused = await api.ask(FIRST);
  expect(refused).toMatchObject({ statusCode: 403 });
  expect(refused instanceof Error && isProviderFailureLogged(refused)).toBe(
    true,
  );
  // The paused user is answered from the recorded refusal, nothing is sent.
  expect(await api.ask(FIRST)).toMatchObject({ statusCode: 403 });
  expect(api.seen).toEqual([FIRST]);
  expect(await api.ask(SECOND)).toBe("Hello.");
  expect(await api.ask()).toBe("Hello.");
  expect(activeProviderFamilyRouteHolds()).toEqual([]);
  expect(activeProviderFamilyHold(ApiProvider.NANO_GPT, MODEL)).toBeUndefined();
  expect(api.errors).toHaveBeenCalledTimes(1);
  expect(api.errors.mock.calls[0]?.[0]).toBe(
    "[NanoGPT] Provider paused a model family, seen by one end user so far",
  );
  expect(JSON.stringify(api.errors.mock.calls)).not.toContain(FIRST);
});

it("holds the family for everyone when a second end user reads the same end", async () => {
  const end = stamp(22);
  const api = nano(
    new Map([
      [FIRST, end],
      [SECOND, end],
      [THIRD, end],
    ]),
  );
  await api.ask(FIRST);
  await api.ask(SECOND);
  expect(activeProviderFamilyRouteHolds()).toMatchObject([
    { apiProvider: ApiProvider.NANO_GPT, family: "anthropic" },
  ]);
  expect(await api.ask(THIRD)).toMatchObject({ statusCode: 403 });
  expect(api.seen).toEqual([FIRST, SECOND]);
});

it("does not add up two end users paused at different times", async () => {
  const api = nano(
    new Map([
      [FIRST, stamp(22)],
      [SECOND, stamp(5)],
    ]),
  );
  await api.ask(FIRST);
  await api.ask(SECOND);
  expect(activeProviderFamilyRouteHolds()).toEqual([]);
  expect(await api.ask(THIRD)).toBe("Hello.");
});

it("holds the family at once when the request named no end user", async () => {
  const api = nano(new Map([[null, stamp(22)]]));
  await api.ask();
  expect(activeProviderFamilyRouteHolds()).toHaveLength(1);
  expect(await api.ask(FIRST)).toMatchObject({ statusCode: 403 });
  expect(api.seen).toEqual([null]);
});
