/// <reference path="./jsdom.d.ts" />

import { afterAll, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JSX } from "react";

/**
 * A form tells its caller whether callApi already logged the failure as an error
 * (a lost request or a 5xx, not a refusal), so that dictation does not write a second row for it (prod UFpplicxQ6cL9buF).
 */

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost:3000/",
});
const originalFetch = globalThis.fetch;
let answer: () => Promise<Response>;

beforeAll(() => {
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    HTMLElement: dom.window.HTMLElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  globalThis.fetch = Object.assign(
    (): Promise<Response> => answer(),
    { preconnect: originalFetch.preconnect },
  );
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  dom.window.close();
});

const user: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

it("marks a request that callApi logged as failed, not a refusal", async () => {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { queryClient } = await import("./store");
  const { useApiForm } = await import("./use-api-mutation-form");
  const { default: definition } =
    await import("../../../user/public/signup/definition");

  let form: ReturnType<typeof useApiForm<typeof definition.PATCH>> | undefined;
  function Form(): JSX.Element {
    form = useApiForm(definition.PATCH, logger, user, "en-GLOBAL", {
      defaultValues: { pendingId: "00000000-0000-4000-8000-000000000001" },
      persistForm: false,
    });
    return <div />;
  }
  const root = createRoot(dom.window.document.body);
  await act(async () => {
    root.render(
      <QueryClientProvider client={queryClient}>
        <Form />
      </QueryClientProvider>,
    );
  });

  const submit = async (): Promise<(boolean | undefined)[]> => {
    const reported: (boolean | undefined)[] = [];
    await act(async () => {
      await form?.submitForm({
        onError: ({ transportFailureReported }) => {
          reported.push(transportFailureReported);
        },
      });
    });
    return reported;
  };

  try {
    answer = () => Promise.reject(new TypeError("Failed to fetch"));
    expect(await submit()).toEqual([true]);
    answer = () =>
      Promise.resolve(
        Response.json(
          {
            success: false,
            message: "Try again later.",
            errorType: {
              errorKey: ErrorResponseTypes.CONFLICT.errorKey,
              errorCode: ErrorResponseTypes.CONFLICT.errorCode,
            },
          },
          { status: ErrorResponseTypes.CONFLICT.errorCode },
        ),
      );
    expect(await submit()).toEqual([false]);
  } finally {
    await act(async () => root.unmount());
  }
});
