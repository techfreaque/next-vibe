// Testing infrastructure - messages are for test debugging, not end users

import type { Page } from "playwright";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import { Methods } from "../../../core/definition/enums";
import {
  READ_IN_BODY_CONTENT_TYPE,
  READ_IN_BODY_HEADER,
  readsInBody,
} from "../../../core/definition/private-read";
import type { WidgetData } from "../../../core/utils/json";
import { serializeGetQuery } from "../../../unified-ui/hooks/call-api";
import { E2E_LOCALE } from "./config";

export interface VisitorResponse {
  status: number;
  body: z.infer<ReturnType<typeof z.json>>;
}

/**
 * Call `endpoint` from the test's browser as its visitor: the page's own
 * cookies (lead, csrf), user agent and client IP ride along, as they do for a
 * call the product makes. For guest-only endpoints that no page hosts a form
 * for (signed-out visitors get a sign-in hub at /tools). A visitor always
 * arrives through a page, which mints their lead; `landingPath` (locale-less)
 * is that page when the browser has not opened one yet.
 */
export async function visitorRequest(
  page: Page,
  baseUrl: string,
  endpoint: CreateApiEndpointAny,
  data: WidgetData,
  landingPath: string,
): Promise<VisitorResponse> {
  const origin = new URL(baseUrl).origin;
  if (!page.url().startsWith(origin)) {
    await page.goto(`${origin}/${E2E_LOCALE}${landingPath}`, {
      waitUntil: "domcontentloaded",
    });
  }
  const isGet = endpoint.method === Methods.GET;
  const query = isGet ? serializeGetQuery(data) : "";
  const privateRead =
    isGet && readsInBody(endpoint.requestSchema, new URLSearchParams(query));
  const url = `${origin}/api/${E2E_LOCALE}/${endpoint.path.join("/")}${query && !privateRead ? `?${query}` : ""}`;
  const headers: Record<string, string> = privateRead
    ? {
        "content-type": READ_IN_BODY_CONTENT_TYPE,
        [READ_IN_BODY_HEADER]: Methods.GET,
      }
    : { "content-type": "application/json" };
  const { status, text } = await page.evaluate(
    async ({ target, method, headers: requestHeaders, body }) => {
      // oxlint-disable-next-line restricted/no-raw-fetch -- the visitor's browser calls the endpoint itself
      const response = await fetch(target, {
        method,
        credentials: "same-origin",
        ...(body === null
          ? {}
          : { headers: requestHeaders, body }),
      });
      return { status: response.status, text: await response.text() };
    },
    {
      target: url,
      method: privateRead ? Methods.POST : endpoint.method,
      headers,
      body: privateRead ? query : isGet ? null : JSON.stringify(data),
    },
  );
  return { status, body: z.json().parse(JSON.parse(text)) };
}
