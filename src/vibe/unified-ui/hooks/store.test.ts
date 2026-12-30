import { QueryObserver } from "@tanstack/react-query";
import { expect, it } from "bun:test";
import { z } from "zod";

import settingsDefinition from "../../agent/chat/settings/definition";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { buildKey } from "./query-key-builder";
import { apiClient, deserializeQueryParams, queryClient } from "./store";

it("leaves JSON-shaped form text intact while restoring serialized filters", () => {
  const schema = z.object({
    query: z.string().min(1),
    filter: z.object({ status: z.string() }),
  });
  const query = '{"kind":"message"}';
  const request = deserializeQueryParams(
    { query, filter: '{"status":"open"}' },
    schema,
  );
  expect(schema.parse(request)).toEqual({ query, filter: { status: "open" } });
});

it("a hot-reloaded copy of the store shares the page's query client", async () => {
  const reloaded: string = "./store.ts?t=1";
  const copy: typeof import("./store") = await import(reloaded);
  expect(copy.deserializeQueryParams).not.toBe(deserializeQueryParams);
  expect(copy.queryClient).toBe(queryClient);
});

it("a refetch after a save does not join the first read that began before it", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const endpoint: CreateApiEndpointAny = settingsDefinition.GET;
  let stored = "old";
  const reads: PromiseWithResolvers<void>[] = [];
  const observer = new QueryObserver(queryClient, {
    queryKey: [buildKey("query", endpoint, undefined, logger)],
    queryFn: async () => {
      const value = stored;
      const gate = Promise.withResolvers<void>();
      reads.push(gate);
      if (reads.length === 1) {
        await gate.promise;
      }
      return value;
    },
  });
  const stop = observer.subscribe(() => undefined);
  try {
    stored = "new";
    await apiClient.refetchEndpoint(settingsDefinition.GET, logger);
    reads[0]?.resolve();
    await Bun.sleep(0);
    expect(observer.getCurrentResult().data).toBe("new");
  } finally {
    stop();
    queryClient.clear();
  }
});
