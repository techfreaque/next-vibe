import { expect, it, mock } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import {
  BULK_REFUSAL_LIMIT,
  BULK_REFUSAL_WINDOW_MS,
  BULK_REFUSALS_MESSAGE,
  noteAnswer,
} from "./bulk-refusals";

function caller(address: string): {
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
  answer: (status: number, times: number, now: number) => void;
} {
  const error = mock<EndpointLogger["error"]>();
  const logger = { ...createEndpointLogger(false, defaultLocale), error };
  return {
    error,
    answer: (status, times, now): void => {
      for (let index = 0; index < times; index++) {
        noteAnswer({
          req: new Request("http://localhost/x", {
            headers: { "x-forwarded-for": address },
          }),
          pathname: `/invented/${String(index)}`,
          status,
          peerAddress: "10.0.0.1",
          cookies: { session: "token", lead: "lead_id" },
          logger,
          now,
        });
      }
    },
  };
}

it("writes one row per caller and window, and again while it goes on", () => {
  const { error, answer } = caller("203.0.113.7");
  answer(404, BULK_REFUSAL_LIMIT - 1, 1000);
  expect(error).not.toHaveBeenCalled();
  answer(400, 1, 2000);
  answer(404, 500, 3000);
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    BULK_REFUSALS_MESSAGE,
    expect.objectContaining({
      address: "203.0.113.7",
      refused: BULK_REFUSAL_LIMIT,
      statuses: `404 x${String(BULK_REFUSAL_LIMIT - 1)}, 400 x1`,
      routes: `no route x${String(BULK_REFUSAL_LIMIT)}`,
      requestsWithSession: 0,
    }),
  );
  answer(404, BULK_REFUSAL_LIMIT, 1000 + BULK_REFUSAL_WINDOW_MS);
  expect(error).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenLastCalledWith(
    BULK_REFUSALS_MESSAGE,
    expect.objectContaining({ previousWindowRefused: BULK_REFUSAL_LIMIT + 500 }),
  );
});

it("never counts our own failures or a visitor who left", () => {
  const { error, answer } = caller("203.0.113.8");
  for (const status of [500, 503, 499, 200]) {
    answer(status, BULK_REFUSAL_LIMIT * 2, 1000);
  }
  expect(error).not.toHaveBeenCalled();
});
