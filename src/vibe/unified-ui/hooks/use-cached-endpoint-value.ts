"use client";

import { notifyManager, useQueryClient } from "@tanstack/react-query";
import { useCallback, useSyncExternalStore } from "react";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { ResponseType } from "../../core/route/response.schema";
import type { EndpointLogger } from "../../logger/types";
import { buildKey } from "./query-key-builder";
import type { FormQueryParams } from "./store";

/**
 * One value out of an endpoint's cached response, without reading the endpoint.
 * The component renders again only when that value changes. A component that
 * needs a single field of a streaming response must not render for every piece
 * of text in it. `select` returns a primitive or an object of the response
 * itself, never a new one.
 */
export function useCachedEndpointValue<
  TEndpoint extends CreateApiEndpointAny,
  TValue,
>(params: {
  endpoint: TEndpoint;
  urlPathParams: FormQueryParams;
  requestData: FormQueryParams;
  logger: EndpointLogger;
  select: (data: TEndpoint["types"]["ResponseOutput"]) => TValue;
}): TValue | undefined {
  const { endpoint, urlPathParams, requestData, logger, select } = params;
  const client = useQueryClient();
  const key = buildKey("query", endpoint, urlPathParams, logger, requestData);
  const subscribe = useCallback(
    (onChange: () => void) => {
      // The cache reports a query that another component creates while it
      // renders. React allows no update from there, so it waits a tick.
      const notify = notifyManager.batchCalls(onChange);
      return client.getQueryCache().subscribe((event) => {
        if (event.query.queryKey[0] === key) {
          notify();
        }
      });
    },
    [client, key],
  );
  const read = (): TValue | undefined => {
    const cached = client.getQueryData<
      ResponseType<TEndpoint["types"]["ResponseOutput"]>
    >([key]);
    return cached?.success ? select(cached.data) : undefined;
  };
  return useSyncExternalStore(subscribe, read, read);
}
