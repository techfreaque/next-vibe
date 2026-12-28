/// <reference path="../../hooks/jsdom.d.ts" />

/**
 * A click on something that opens another view must not vanish when the code of
 * that view cannot be loaded.
 */
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import type { NavigationStackEntry } from "next-vibe/core/definition/endpoint";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import type { JSX } from "react";
import { z } from "zod";

import type { CliComponent } from "../../_shared/lazy-widget";
import { scopedTranslation as statesTranslation } from "../../templates/states/i18n";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/en-US/user/settings",
  pretendToBeVisual: true,
});
const refused = { title: "failed", description: "failed" } as const;
const { t } = statesTranslation.scopedT(defaultLocale);

beforeAll(async () => {
  // The router of the page is not running here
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
  window.scrollTo = (): void => undefined;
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
  });
});

afterAll(() => {
  dom.window.close();
});

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER],
};

async function openPage(search = ""): Promise<{
  errors: string[];
  next: PromiseWithResolvers<{ default: () => JSX.Element }>[];
  text: () => string;
  /** The start page is on screen. */
  startShown: () => boolean;
  /** A view that opens a further one, whose code never comes. */
  Between: () => JSX.Element;
  click: (label: string) => Promise<void>;
  settle: (change: () => void) => Promise<void>;
  close: () => Promise<void>;
}> {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { queryClient } = await import("../../hooks/store");
  const { lazyWidget } = await import("../../_shared/lazy-widget");
  const { useWidgetNavigation } =
    await import("../../_shared/use-widget-context");
  const { Toaster } = await import("next-vibe/ui/components/toaster");
  const { EndpointsPage } = await import("./EndpointsPage");
  const { createEndpoint } =
    await import("next-vibe/core/definition/create-i18n");
  const { customWidgetObject } = await import("../../_shared/utils");
  const { requestField } = await import("../../_shared/utils-i18n");
  const view = (render: CliComponent, name: string) =>
    createEndpoint({
      scopedTranslation: statesTranslation,
      method: Methods.POST,
      path: ["test", name],
      title: "loading",
      titleShort: "loading",
      description: "loading",
      icon: "lock",
      category: "account",
      ui: { scope: "self" },
      tags: ["loading"],
      allowedRoles: [UserRole.CUSTOMER] as const,
      fields: customWidgetObject({
        render,
        usage: { request: "data" } as const,
        children: {
          note: requestField(statesTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "loading",
            schema: z.string().optional(),
          }),
        },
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
      examples: { requests: { default: {} } },
    });

  /** One entry per request for the code of the next view. */
  const next: PromiseWithResolvers<{ default: () => JSX.Element }>[] = [];
  const target = view(
    lazyWidget(() => {
      const request = Promise.withResolvers<{ default: () => JSX.Element }>();
      next.push(request);
      return request.promise;
    }),
    "next",
  ).POST;
  if (search) {
    dom.window.history.replaceState(null, "", `/en-US/user/settings${search}`);
    void mock.module("../../hooks/resolve-endpoint", () => ({
      resolveEndpoint: () => Promise.resolve(target),
      withRecordPrefill: (entry: NavigationStackEntry) =>
        Promise.resolve(entry),
    }));
  }
  function Start(): JSX.Element {
    const { push } = useWidgetNavigation();
    return (
      <button type="button" onClick={(): void => push(target)}>
        Open
      </button>
    );
  }
  const further = view(
    lazyWidget(
      () => Promise.withResolvers<{ default: () => JSX.Element }>().promise,
    ),
    "further",
  ).POST;
  function Between(): JSX.Element {
    const { push } = useWidgetNavigation();
    return (
      <button type="button" onClick={(): void => push(further)}>
        Further
      </button>
    );
  }
  const start = lazyWidget(() => Promise.resolve({ default: Start }));
  await start.preload();
  const page = view(start, "start");

  const errors: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: () => undefined,
    warn: () => undefined,
    vibe: () => undefined,
    error: (message: string) => {
      errors.push(message);
    },
  };
  const host = dom.window.document.createElement("div");
  dom.window.document.body.append(host);
  const root = createRoot(host);
  const settle = async (change: () => void): Promise<void> => {
    await act(async () => {
      change();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  };
  await settle(() =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <EndpointsPage
          endpoint={page}
          locale={defaultLocale}
          user={user}
          logger={logger}
          platform={Platform.NEXT_PAGE}
          urlNavigation={search !== ""}
        />
        <Toaster />
      </QueryClientProvider>,
    ),
  );
  return {
    errors,
    next,
    text: () => host.textContent ?? "",
    startShown: () =>
      [...host.querySelectorAll("button")]
        .find((button) => button.textContent === "Open")
        ?.closest(".hidden") === null,
    Between,
    settle,
    click: (label) =>
      settle(() => {
        const button = [...host.querySelectorAll("button")].find(
          (candidate) => candidate.textContent === label,
        );
        expect(button).toBeDefined();
        button?.click();
      }),
    close: async (): Promise<void> => {
      await settle(() => root.unmount());
      host.remove();
      dom.window.history.replaceState(null, "", "/en-US/user/settings");
    },
  };
}

const NextView = (): JSX.Element => <p>Next view</p>;

describe("opening the next view", () => {
  it("keeps the first page away while a third view loads", async () => {
    const page = await openPage();
    try {
      expect(page.startShown()).toBe(true);
      await page.click("Open");
      expect(page.startShown()).toBe(true);
      await page.settle(() => page.next[0]?.resolve({ default: page.Between }));
      expect(page.startShown()).toBe(false);

      await page.click("Further");
      expect(page.text()).toContain("Further");
      expect(page.startShown()).toBe(false);
    } finally {
      await page.close();
    }
  });

  it("says that the view did not load and opens it on retry", async () => {
    const page = await openPage();
    try {
      await page.click("Open");
      await page.settle(() => page.next[0]?.reject(new Error("no answer")));
      expect(page.text()).toContain(t("failed"));
      expect(page.errors).toEqual(["View could not be loaded"]);

      await page.click(t("retry"));
      expect(page.next).toHaveLength(2);
      await page.settle(() => page.next[1]?.resolve({ default: NextView }));
      expect(page.text()).toContain("Next view");
      expect(page.text()).not.toContain(t("failed"));
      expect(page.errors).toHaveLength(1);
    } finally {
      await page.close();
    }
  });

  it("says so at once without a connection, though the page reloads later", async () => {
    const { resetChunkReloadForTests } =
      await import("next-vibe/logger/chunk-reload");
    const online = Object.getOwnPropertyDescriptor(navigator, "onLine");
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    });
    const page = await openPage();
    try {
      await page.click("Open");
      await page.settle(() =>
        page.next[0]?.reject(
          new TypeError(
            "Failed to fetch dynamically imported module: http://localhost/next.js",
          ),
        ),
      );
      expect(page.text()).toContain(t("failed"));
      expect(page.text()).toContain(t("retry"));
      expect(dom.window.location.search).toBe("");
    } finally {
      await page.close();
      resetChunkReloadForTests();
      if (online) {
        Object.defineProperty(navigator, "onLine", online);
      } else {
        Reflect.deleteProperty(navigator, "onLine");
      }
    }
  });

  it("offers a linked view again when it did not load", async () => {
    const page = await openPage("?view=next");
    try {
      expect(page.next).toHaveLength(1);
      await page.settle(() => page.next[0]?.reject(new Error("no answer")));
      expect(page.text()).toContain("Open");
      expect(page.text()).toContain(t("failed"));

      await page.click(t("retry"));
      await page.settle(() => page.next[1]?.resolve({ default: NextView }));
      expect(page.text()).toContain("Next view");
      expect(page.text()).not.toContain(t("failed"));
    } finally {
      await page.close();
    }
  });
});
