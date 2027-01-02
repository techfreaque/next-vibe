import { expect } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { SampleCompany } from "./company";

const logger = createEndpointLogger(false, "de-DE");

/** What a screen sends: what has a default may be missing, and some send nothing. */
type Sent<Input> = [Input] extends [never]
  ? Record<string, never> | undefined
  : Input;

/** One call of the app, the way its screens make it. */
export async function ask<T extends CreateApiEndpointAny>(
  company: SampleCompany,
  endpoint: T,
  data: Sent<T["types"]["RequestInput"]>,
  urlPathParams?: Sent<T["types"]["UrlVariablesInput"]>,
): Promise<T["types"]["ResponseOutput"]> {
  const { callApi } = await import("next-vibe/unified-ui/hooks/call-api");
  const response: ResponseType<T["types"]["ResponseOutput"]> = await callApi(
    endpoint,
    logger,
    company.user,
    company.locale,
    data,
    urlPathParams,
  );
  if (!response.success) {
    expect.unreachable(response.message);
  }
  // What a screen gets has to be what the server could have sent.
  expect(
    endpoint.responseSchema.safeParse(response.data).error,
  ).toBeUndefined();
  return response.data;
}
