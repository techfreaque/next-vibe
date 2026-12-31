import { expect, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";

import definition from "./definition";

const logger = createEndpointLogger(false, defaultLocale);
const range = { from: "2026-12-01", to: "2026-12-31" };

test("a dashboard keeps the rows of every filter and period apart", () => {
  const keys = [
    {},
    { failure: "account" },
    { failure: "error" },
    { failure: "error", range },
  ].map((request) =>
    buildKey<CreateApiEndpointAny>(
      "query",
      definition.GET,
      undefined,
      logger,
      request,
    ),
  );
  expect(new Set(keys).size).toBe(keys.length);
});
