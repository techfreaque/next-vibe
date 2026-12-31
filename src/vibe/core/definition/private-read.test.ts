/**
 * What a person types, and who they are, never becomes part of an address.
 *
 * Every GET definition is called through the real client with a text in each
 * field that can hold one. A new endpoint is covered without a list; only a
 * text in the path itself needs a reviewed entry below.
 */

import { afterAll, describe, expect, it, spyOn } from "bun:test";
import { z } from "zod";

import { getEndpoint } from "@/generated/endpoints/endpoint";
import { endpointsMeta } from "@/generated/endpoints/meta/en";
import usersList from "@/users/list/definition";

import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { callApi } from "../../unified-ui/hooks/call-api";
import { scopedTranslation } from "../i18n/shared";
import { ErrorResponseTypes, fail } from "../route/response.schema";
import type { WidgetData } from "../utils/json";
import type { CreateApiEndpointAny } from "./endpoint-base";
import { Methods } from "./enums";
import { readsInBody, TAKES_READ_IN_BODY_HEADER } from "./private-read";

const TEXT = "someone@example.com";
const LOCALE = "en-GLOBAL";
/** Signed in, so the server is asked and not a guest's browser storage. */
const admin = {
  isPublic: false as const,
  id: "00000000-0000-4000-8000-000000000002",
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.ADMIN],
};
const logger = createEndpointLogger(false, LOCALE);

/** Names that say a value belongs to a person, whatever its schema is. */
const PERSONAL_NAME =
  /^(?:email|e_?mail|name|(?:first|last|full|user|contact)_?name|phone|password|token|message|query|search|text|content)$/i;

/**
 * Text in a path that is not an id. Pictures and downloads are opened by the
 * browser itself (`<img>`, links in mails), which can only send an address.
 */
const PATH_TEXT: readonly string[] = [
  "v1/media/[threadId]/[filename]: filename",
  "vibe/agent/chat/threads/files/[threadId]/[filename]: filename",
  // The fixed name of a published question. Outside a dev server only an admin
  // gets an answer, everybody else a 404. Hidden and unread texts go to nobody.
  "vibe/agent/refusal-index/answers/[slug]: slug",
];

/** Formats that cannot hold a sentence, a name or an address. */
const FIXED_FORMATS = new Set(["uuid", "guid", "date", "datetime"]);

interface Leaf {
  path: string[];
  text: boolean;
}

function leaves(schema: z.core.$ZodType, path: string[] = []): Leaf[] {
  if (schema instanceof z.ZodObject) {
    return Object.entries(schema.shape).flatMap(([key, child]) =>
      leaves(child, [...path, key]),
    );
  }
  if (schema instanceof z.ZodArray) {
    return leaves(schema.element, [...path, "0"]);
  }
  if (schema instanceof z.ZodUnion) {
    return schema.options.flatMap((option) => leaves(option, path));
  }
  if (schema instanceof z.ZodPipe) {
    return leaves(schema.out, path);
  }
  if (
    schema instanceof z.ZodOptional ||
    schema instanceof z.ZodNullable ||
    schema instanceof z.ZodDefault ||
    schema instanceof z.ZodPrefault ||
    schema instanceof z.ZodCatch ||
    schema instanceof z.ZodReadonly
  ) {
    return leaves(schema.unwrap(), path);
  }
  const text =
    schema instanceof z.ZodStringFormat
      ? !FIXED_FORMATS.has(schema.format ?? "")
      : schema instanceof z.ZodString ||
        schema instanceof z.ZodTransform ||
        schema instanceof z.ZodUnknown ||
        schema instanceof z.ZodCustom ||
        schema instanceof z.ZodRecord;
  return [{ path, text: text || PERSONAL_NAME.test(path.at(-1) ?? "") }];
}

function requestWith(path: readonly string[], value: string): WidgetData {
  const [key, ...rest] = path;
  if (key === undefined) {
    return value;
  }
  const child = requestWith(rest, value);
  return key === "0" ? [child] : { [key]: child };
}

const REFUSED = fail({
  message: scopedTranslation.scopedT(LOCALE).t("errorTypes.bad_request"),
  errorType: ErrorResponseTypes.BAD_REQUEST,
});
let newServer = false;
const sent: { url: string; method?: string; body: string }[] = [];
const fetched = spyOn(globalThis, "fetch").mockImplementation(
  Object.assign(
    (input: string | URL | Request, init?: RequestInit) => {
      sent.push({
        url: String(input instanceof Request ? input.url : input),
        method: init?.method,
        body: typeof init?.body === "string" ? init.body : "",
      });
      return Promise.resolve(
        Response.json(REFUSED, {
          headers: newServer ? { [TAKES_READ_IN_BODY_HEADER]: "1" } : {},
        }),
      );
    },
    { preconnect: () => undefined },
  ),
);
afterAll(() => {
  fetched.mockRestore();
});

async function reads(): Promise<[string, CreateApiEndpointAny][]> {
  const found = new Map<string, CreateApiEndpointAny>();
  for (const { method, path, toolName } of endpointsMeta) {
    const key = path.join("/");
    if (method === Methods.GET && !found.has(key)) {
      const endpoint = await getEndpoint(toolName);
      if (endpoint) {
        found.set(key, endpoint);
      }
    }
  }
  return [...found];
}

describe("reads with private fields", () => {
  it("stay a GET until the server says that it takes them", async () => {
    const search = async (): Promise<string | undefined> => {
      sent.length = 0;
      await callApi<CreateApiEndpointAny>(
        usersList.GET,
        logger,
        admin,
        LOCALE,
        { search: TEXT },
        undefined,
      );
      return sent[0]?.method;
    };
    expect(await search()).toBe(Methods.GET);
    expect(sent[0]?.url).toContain("?search=");
    expect(await search()).toBe(Methods.GET);
    newServer = true;
    expect(await search()).toBe(Methods.GET);
    expect(await search()).toBe(Methods.POST);
    expect(sent[0]?.url).not.toContain("?");
  });

  it("no GET definition sends a text in its address", async () => {
    const leaks: string[] = [];
    let checked = 0;
    for (const [key, endpoint] of await reads()) {
      const params = Object.fromEntries(
        endpoint.path
          .filter((part) => part.startsWith("["))
          .map((part) => [part.slice(1, -1), crypto.randomUUID()]),
      );
      for (const { path, text } of leaves(endpoint.requestSchema)) {
        if (!text || path.length === 0) {
          continue;
        }
        const field = path.join(".");
        sent.length = 0;
        const query = new URLSearchParams([
          [field.replace(/\.0(?=\.|$)/g, "[0]"), TEXT],
        ]);
        if (!readsInBody(endpoint.requestSchema, query)) {
          leaks.push(`${key}: ${field}`);
          continue;
        }
        await callApi<CreateApiEndpointAny>(
          endpoint,
          logger,
          admin,
          LOCALE,
          requestWith(path, TEXT),
          params,
        );
        checked++;
        if (sent.length === 0) {
          leaks.push(`${key}: ${field} was not sent`);
        }
        for (const request of sent) {
          if (
            request.url.includes("?") ||
            request.method !== Methods.POST ||
            !new URLSearchParams(request.body).has([...query.keys()][0] ?? "")
          ) {
            leaks.push(`${key}: ${field} -> ${request.method} ${request.url}`);
          }
        }
      }
    }
    expect(leaks).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  }, 120_000);

  it("text in the path of a GET is reviewed", async () => {
    const found = (await reads()).flatMap(([key, endpoint]) =>
      leaves(endpoint.requestUrlPathParamsSchema)
        .filter(({ path, text }) => text && !/id$/i.test(path.at(-1) ?? "id"))
        .map(({ path }) => `${key}: ${path.join(".")}`),
    );
    expect(found.toSorted()).toEqual([...PATH_TEXT]);
  }, 60_000);

  it("keeps switches, ids, dates and options in the address", () => {
    const schema = usersList.GET.requestSchema;
    const asked = (query: string): boolean =>
      readsInBody(schema, new URLSearchParams(query));
    expect(asked("page=2&accountState[0]=x&signupFrom=2026-01-02")).toBe(false);
    expect(asked("search=")).toBe(false);
    expect(asked(`search=${encodeURIComponent(TEXT)}`)).toBe(true);
    // Not declared: nothing is known about it.
    expect(asked("other=Anna")).toBe(true);
  });
});
