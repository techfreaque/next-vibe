/// <reference path="../../../../vibe/unified-ui/hooks/jsdom.d.ts" />

/**
 * What the trip form shows is what it saves. A return time of 17:45 was once
 * saved as 00:00: the saved trip arrived after the person had typed, replaced
 * the value in the form, and the screen went on showing what was typed.
 */

import { afterAll, afterEach, beforeAll, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import type { EndpointFormValues } from "next-vibe/unified-ui/_shared/react-types";
import { act, type JSX } from "react";
import type { UseFormReturn } from "react-hook-form";

import definition from "../[orderId]/settle/definition";

const dom = new JSDOM("<!doctype html><body></body>", {
  url: "http://localhost:3000/",
});
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: () => undefined,
  info: () => undefined,
  vibe: () => undefined,
  warn: () => undefined,
};
const browserGlobals = {
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
  HTMLElement: dom.window.HTMLElement,
  HTMLInputElement: dom.window.HTMLInputElement,
  HTMLTextAreaElement: dom.window.HTMLTextAreaElement,
  HTMLSelectElement: dom.window.HTMLSelectElement,
  Element: dom.window.Element,
  Node: dom.window.Node,
  MutationObserver: dom.window.MutationObserver,
  getComputedStyle: dom.window.getComputedStyle,
  IS_REACT_ACT_ENVIRONMENT: true,
};
const originalGlobals = Object.keys(browserGlobals).map((name) => ({
  name,
  descriptor: Object.getOwnPropertyDescriptor(globalThis, name),
}));
const savedReturn = new Date("2026-12-29T00:00:00.000Z");

let close: (() => Promise<void>) | undefined;

beforeAll(() => {
  Object.assign(globalThis, browserGlobals);
});

afterEach(async () => {
  await close?.();
  close = undefined;
});

afterAll(() => {
  for (const { name, descriptor } of originalGlobals) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

type SettleValues = EndpointFormValues<typeof definition.POST>;
type Settle = UseFormReturn<SettleValues>;

async function openForm(returnAt: Date | undefined): Promise<{
  form: () => Settle;
  clock: () => HTMLInputElement;
  type: (text: string) => Promise<void>;
  tripArrives: () => Promise<void>;
}> {
  const { createRoot } = await import("react-dom/client");
  const { useForm } = await import("react-hook-form");
  const { Form } = await import("next-vibe/ui/components/form/form");
  const { WidgetContextProvider } =
    await import("next-vibe/unified-ui/_shared/WidgetContextProvider");
  const { NavigationStackProvider, useNavigationStack } =
    await import("next-vibe/unified-ui/hooks/use-navigation-stack");
  const { useFillFromSaved } =
    await import("next-vibe/unified-ui/hooks/use-fill-from-saved");
  const { scopedTranslation } = await import("../../i18n");
  const { TravelDateTime } = await import("./travel-date-time");
  const { t } = scopedTranslation.scopedT("en-GLOBAL");

  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  const root = createRoot(container);
  let form: Settle | undefined;

  function Page({ trip }: { trip?: { id: string; at: Date } }): JSX.Element {
    const navigation = useNavigationStack();
    const settle = useForm<SettleValues>({ defaultValues: { returnAt } });
    form = settle;
    useFillFromSaved(settle, trip, (fill, saved) => {
      fill("returnAt", saved.at);
    });
    return (
      <WidgetContextProvider<typeof definition.POST>
        context={{
          locale: "en-GLOBAL",
          isInteractive: true,
          user,
          logger,
          platform: Platform.NEXT_PAGE,
          endpointFields: definition.POST.fields,
          disabled: false,
          response: undefined,
          navigation,
          endpoint: definition.POST,
          t,
          form: settle,
        }}
      >
        <Form form={settle}>
          <TravelDateTime
            fieldName="returnAt"
            field={definition.POST.fields.children.returnAt}
          />
        </Form>
      </WidgetContextProvider>
    );
  }

  const show = async (trip?: { id: string; at: Date }): Promise<void> => {
    await act(async () => {
      root.render(
        <NavigationStackProvider>
          <Page trip={trip} />
        </NavigationStackProvider>,
      );
    });
  };
  close = async (): Promise<void> => {
    await act(async () => root.unmount());
    container.remove();
  };
  await show();

  const clock = (): HTMLInputElement => {
    const input = [...container.querySelectorAll("input")].find(
      (element) => element.maxLength === 5,
    );
    if (!input) {
      return expect.unreachable("no time box");
    }
    return input;
  };
  return {
    form: () => form ?? expect.unreachable("no form"),
    clock,
    type: async (text) => {
      const setText = Object.getOwnPropertyDescriptor(
        dom.window.HTMLInputElement.prototype,
        "value",
      )?.set;
      await act(async () => {
        setText?.call(clock(), text);
        clock().dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      });
    },
    tripArrives: () => show({ id: "trip", at: savedReturn }),
  };
}

it("keeps a typed time when the saved trip arrives later", async () => {
  const page = await openForm(new Date("2026-12-29T09:00:00.000Z"));
  await page.type("17:45");
  await page.tripArrives();

  expect(page.clock().value).toBe("17:45");
  expect(page.form().getValues("returnAt")).toEqual(
    new Date("2026-12-29T17:45:00.000Z"),
  );
});

it("shows the time that is saved when the day arrives after a typed time", async () => {
  const page = await openForm(undefined);
  await page.type("17:45");
  await page.tripArrives();

  const saved = page.form().getValues("returnAt");
  expect(saved).toBeInstanceOf(Date);
  expect(page.clock().value).toBe(
    saved instanceof Date ? saved.toISOString().slice(11, 16) : "",
  );
});

it("fills an untouched form from the saved trip", async () => {
  const page = await openForm(undefined);
  await page.tripArrives();

  expect(page.clock().value).toBe("00:00");
  expect(page.form().getValues("returnAt")).toEqual(savedReturn);
});
