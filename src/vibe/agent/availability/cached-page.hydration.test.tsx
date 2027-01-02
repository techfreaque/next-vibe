/// <reference path="../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, setSystemTime } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import { ChatModelId, getListedChatRoute } from "../ai-stream/models";
import { isModelProviderAvailable } from "../models/models";
import { setMeasuredAnswers } from "../models/pricing/measured-answers.server";
import { ModelCreditDisplay } from "../models/widget/model-credit-display";
import { getEnvAvailability } from "./env-availability";
import {
  AgentAvailabilityProvider,
  useProviderAvailability,
} from "./env-availability-store";

const MODEL = ChatModelId.GEMINI_3_8_FLASH;

it("hydrates a cached page after a hold ended and a new measurement came in", async () => {
  const start = Date.now();
  const base = { ...(await getEnvAvailability()), aimlApi: true };
  const route = getListedChatRoute(MODEL, base);
  if (!route?.providerModel) {
    expect.unreachable("A listed route is needed for the hold fixture");
  }
  const { apiProvider, providerModel } = route;
  const listed = route;
  const availability = {
    ...base,
    measuredAnswers: { models: { [MODEL]: { usual: 4.6 } }, scale: {} },
    heldRoutes: [
      { apiProvider, providerModel, until: start + 60_000, code: "test" },
    ],
  };
  function Page(): JSX.Element {
    const open = isModelProviderAvailable(listed, useProviderAvailability());
    return (
      <div>
        <ModelCreditDisplay modelId={MODEL} locale="en-US" showMoney={false} />
        <p>{open ? "open" : "held"}</p>
      </div>
    );
  }
  const app = (
    <AgentAvailabilityProvider availability={availability}>
      <Page />
    </AgentAvailabilityProvider>
  );

  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previousGlobals = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  const errors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    // The server measured again after the page took its copy.
    setMeasuredAnswers({ models: { [MODEL]: { usual: 9.1 } }, scale: {} });
    container.innerHTML = renderToString(app);
    expect(container.textContent).toContain("~4.6 credits");
    expect(container.textContent).toContain("held");

    setSystemTime(start + 3_600_000);
    Object.assign(globalThis, {
      window: dom.window,
      document: dom.window.document,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, app, {
        onRecoverableError: (error) => {
          errors.push(String(error));
        },
      });
    });
    expect(errors).toEqual([]);
    expect(container.textContent).toContain("~4.6 credits");

    // The ended hold leaves once the page is alive.
    await act(async () => {
      await Bun.sleep(20);
    });
    expect(container.textContent).toContain("open");
  } finally {
    await act(async () => root?.unmount());
    setSystemTime();
    setMeasuredAnswers(null);
    for (const [key, descriptor] of previousGlobals) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    dom.window.close();
  }
});
