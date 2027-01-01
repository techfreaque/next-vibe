/// <reference path="../unified-ui/hooks/jsdom.d.ts" />

/** Every kind of form field shows what the tool will run with. */
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { scopedTranslation } from "../unified-ui/templates/states/i18n";
import { readCallInput } from "./call-input";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/en-US/threads",
  pretendToBeVisual: true,
});
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserRole.CUSTOMER],
};

beforeAll(async () => {
  const navigation = {
    ...(await import("next-vibe/ui/hooks/use-navigation")),
  };
  void mock.module("next-vibe/ui/hooks/use-navigation", () => ({
    ...navigation,
    useSearchParams: () => new URLSearchParams(),
    useRouter: () => ({
      push: () => undefined,
      replace: () => undefined,
      refresh: () => undefined,
      back: () => undefined,
      forward: () => undefined,
      prefetch: () => undefined,
    }),
    usePathname: () => "/",
    useParams: () => ({}),
  }));
  const { window } = dom;
  for (const name of Object.getOwnPropertyNames(window)) {
    if (
      /^(HTML|SVG)|^(Element|Node|NodeFilter|Event|CustomEvent|MutationObserver|DocumentFragment|KeyboardEvent|MouseEvent|PointerEvent|localStorage|sessionStorage|location|history|getComputedStyle|requestAnimationFrame|cancelAnimationFrame)$/.test(
        name,
      )
    ) {
      Object.defineProperty(globalThis, name, {
        configurable: true,
        writable: true,
        value: Reflect.get(window, name),
      });
    }
  }
  Object.assign(globalThis, {
    window,
    document: window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
    ResizeObserver: class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    },
  });
});

afterAll(() => {
  dom.window.close();
});

const refused = { title: "failed", description: "failed" } as const;
const level = z.enum(["level.low", "level.high"]);
const options = [
  { value: "level.low", label: "queueZero" as const },
  { value: "level.high", label: "cached" as const },
];
const HIGH = "Showing saved data";

const base = {
  type: WidgetType.FORM_FIELD,
  label: "loading",
} as const;

async function fieldOf(kind: string) {
  const { requestField } = await import("../unified-ui/_shared/utils-i18n");
  const text = (
    fieldType:
      | FieldDataType.TEXT
      | FieldDataType.TEXTAREA
      | FieldDataType.COLOR
      | FieldDataType.TIME
      | FieldDataType.UUID
      | FieldDataType.TEL,
  ) =>
    requestField(scopedTranslation, {
      ...base,
      fieldType,
      schema: z.string().trim().optional(),
    });
  switch (kind) {
    case "select":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.SELECT,
        options,
        schema: level.optional(),
      });
    case "multiselect":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.MULTISELECT,
        options,
        schema: z.array(level).optional(),
      });
    case "filter pills":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.FILTER_PILLS,
        options,
        schema: level,
      });
    case "number":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.NUMBER,
        schema: z.coerce.number().optional(),
      });
    case "int":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.INT,
        schema: z.number().int().optional(),
      });
    case "slider":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.SLIDER,
        min: 0,
        max: 100,
        schema: z.number(),
      });
    case "boolean":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.BOOLEAN,
        schema: z.boolean().optional(),
      });
    case "date":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.DATE,
        schema: z.coerce.date().optional(),
      });
    case "datetime":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.DATETIME,
        schema: z.coerce.date().optional(),
      });
    case "tags":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.TAGS,
        schema: z.array(z.string()).optional(),
      });
    case "text array":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.TEXT_ARRAY,
        schema: z.array(z.string()).optional(),
      });
    case "json":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.JSON,
        schema: z.object({ level }).optional(),
      });
    case "country":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.COUNTRY_SELECT,
        schema: z.string().trim().toUpperCase().optional(),
      });
    case "currency":
      return requestField(scopedTranslation, {
        ...base,
        fieldType: FieldDataType.CURRENCY_SELECT,
        schema: z.enum(["EUR", "USD"]).optional(),
      });
    case "textarea":
      return text(FieldDataType.TEXTAREA);
    case "color":
      return text(FieldDataType.COLOR);
    case "time":
      return text(FieldDataType.TIME);
    case "uuid":
      return text(FieldDataType.UUID);
    case "phone":
      return text(FieldDataType.TEL);
    default:
      return text(FieldDataType.TEXT);
  }
}

/** What a person reads in the field: its text, boxes, and whether it is on. */
async function shownIn(kind: string, sent: WidgetData): Promise<string> {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { queryClient } = await import("../unified-ui/hooks/store");
  const { NavigationStackProvider } =
    await import("../unified-ui/hooks/use-navigation-stack");
  const { EndpointRenderer } =
    await import("../unified-ui/renderers/web/EndpointRenderer");
  const { createEndpoint } =
    await import("next-vibe/core/definition/create-i18n");
  const { objectField } = await import("../unified-ui/_shared/utils-i18n");
  const endpoint = createEndpoint({
    scopedTranslation,
    method: Methods.POST,
    path: ["test", "field"],
    title: "loading",
    titleShort: "loading",
    description: "loading",
    icon: "lock",
    category: "account",
    ui: { scope: "self" },
    tags: ["loading"],
    allowedRoles: [UserRole.CUSTOMER] as const,
    fields: objectField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      usage: { request: "data" } as const,
      children: { field: await fieldOf(kind) },
    }),
    errorTypes: {
      [EndpointErrorTypes.VALIDATION_FAILED]: refused,
      [EndpointErrorTypes.NETWORK_ERROR]: refused,
      [EndpointErrorTypes.UNAUTHORIZED]: refused,
      [EndpointErrorTypes.FORBIDDEN]: refused,
      [EndpointErrorTypes.NOT_FOUND]: refused,
      [EndpointErrorTypes.SERVER_ERROR]: refused,
      [EndpointErrorTypes.UNKNOWN_ERROR]: refused,
      [EndpointErrorTypes.UNSAVED_CHANGES]: refused,
      [EndpointErrorTypes.CONFLICT]: refused,
    },
    successTypes: refused,
    examples: { requests: { default: { field: sent } } },
  }).POST;
  const container = dom.window.document.body.appendChild(
    dom.window.document.createElement("div"),
  );
  const root = createRoot(container);
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <NavigationStackProvider>
          <EndpointRenderer
            endpoint={endpoint}
            data={
              readCallInput(endpoint.formSchema, { field: sent }).values
            }
            user={user}
            logger={logger}
            locale={defaultLocale}
            platform={Platform.NEXT_PAGE}
            response={undefined}
            disabled
          />
        </NavigationStackProvider>
      </QueryClientProvider>,
    ),
  );
  // The code of a field is loaded when it is first drawn.
  for (let tries = 0; tries < 100 && !container.textContent; tries++) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  }
  const boxes = [...container.querySelectorAll("input, textarea")].map((box) =>
    "value" in box ? String(box.value) : "",
  );
  // Radix keeps a hidden list with every option beside the chosen one.
  for (const list of container.querySelectorAll("select")) {
    list.remove();
  }
  // Of several buttons, the chosen one is drawn unlike the others.
  const buttons = [...container.querySelectorAll("button")];
  const chosen = buttons
    .filter(
      (button) =>
        kind === "filter pills" &&
        buttons.some((other) => other.className !== button.className),
    )
    .map((button) => `${button.textContent}:${button.className.length}`);
  const on = [
    ...container.querySelectorAll(
      '[aria-checked="true"], [aria-pressed="true"], [data-state="checked"]',
    ),
  ].map((item) => `on:${item.textContent}`);
  const slider = [...container.querySelectorAll("[aria-valuenow]")].map(
    (item) => `at:${item.getAttribute("aria-valuenow")}`,
  );
  const shown = [container.textContent, ...chosen, ...boxes, ...on, ...slider].join(" | ");
  await act(async () => root.unmount());
  container.remove();
  return shown;
}

describe("the field of a call", () => {
  it.each([
    ["select", "high", HIGH],
    ["multiselect", ["high"], HIGH],
    ["filter pills", "high", `${HIGH}:`],
    ["number", "", "0"],
    ["number", " 12.5 ", "12.5"],
    ["int", "41", "41"],
    ["slider", "41", "41"],
    ["boolean", "true", "on:"],
    ["date", "Jan 5, 2027 12:00", "2027"],
    ["datetime", "Jan 5, 2027 12:00", "2027"],
    ["tags", '["red","blue"]', "blue"],
    ["text array", "red", "red"],
    ["json", '{"level":"high"}', "level.high"],
    ["country", "de", "Germany"],
    ["currency", "eur", "EUR"],
    ["text", " Ada ", "Ada"],
    ["textarea", "Ada", "Ada"],
    ["color", "#ff0000", "#ff0000"],
    ["time", "12:30", "12:30"],
    ["uuid", user.id ?? "", user.id ?? ""],
    ["phone", "+43 1 234", "234"],
  ])("%s shows %j as %s", async (kind, sent, expected) => {
    expect(await shownIn(kind, sent)).toContain(expected);
  });
});
