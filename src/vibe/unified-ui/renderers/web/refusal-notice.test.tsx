/// <reference path="../../hooks/jsdom.d.ts" />

/**
 * Every form with a save button says why a save was refused, once. A folder
 * rename the server refused left the dialog open without a word (12-27), and
 * about a hundred widgets had no place for the reason.
 */
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { Methods } from "next-vibe/core/definition/enums";
import {
  ErrorResponseTypes,
  failInline,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { createRefusalLines } from "../../_shared/refusal-line";
import { getEndpoint } from "@/generated/endpoints/endpoint";
import { pathToAliasMap } from "@/generated/endpoints/alias-map";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost",
  // Without it a chart that cannot draw here ends the test instead of logging
  pretendToBeVisual: true,
});
const originalFetch = globalThis.fetch;
/** Fewer forms than this and the search for save buttons is broken. */
const FEWEST_FORMS = 200;
/** The same for tools that take a list. */
const FEWEST_CARDS = 50;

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
  // jsdom has no layout: whatever is not hidden counts as shown
  window.Element.prototype.getClientRects = function rects(
    this: Element,
  ): DOMRectList {
    const hidden = this.closest("[hidden], .hidden, .sr-only") !== null;
    return Object.assign([], {
      length: hidden ? 0 : 1,
      item: () => null,
    });
  };
  window.Element.prototype.scrollIntoView = (): void => undefined;
  const observer = class {
    observe(): void {
      return undefined;
    }
    unobserve(): void {
      return undefined;
    }
    disconnect(): void {
      return undefined;
    }
  };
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
  Object.assign(window, {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }),
  });
  Object.assign(globalThis, {
    window,
    document: window.document,
    navigator: window.navigator,
    ResizeObserver: observer,
    IntersectionObserver: observer,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  // Reads of the widgets stay open: only the refused save matters here
  globalThis.fetch = Object.assign(
    (): Promise<Response> => new Promise<Response>(() => undefined),
    { preconnect: originalFetch.preconnect },
  );
});

afterAll(() => {
  globalThis.fetch = originalFetch;
  dom.window.close();
});

const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.CUSTOMER, UserPermissionRole.ADMIN],
};
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

describe("a refused save", () => {
  it("is shown exactly once by every form with a save button", async () => {
    const { act, Suspense } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryProvider } = await import("../../hooks/query-provider");
    const { NavigationStackProvider } =
      await import("../../hooks/use-navigation-stack");
    const { LoggerProvider } =
      await import("next-vibe/ui/hooks/logger-provider");
    const { AgentAvailabilityProvider } =
      await import("next-vibe/agent/availability/env-availability-store");
    const { getEnvAvailability } =
      await import("next-vibe/agent/availability/env-availability");
    const { EndpointRenderer } = await import("./EndpointRenderer");
    const silent: string[] = [];
    const repeated: string[] = [];
    const broken: string[] = [];
    const availability = await getEnvAvailability();
    let forms = 0;

    for (const path of new Set<string>(Object.values(pathToAliasMap))) {
      const endpoint = await getEndpoint(path);
      if (!endpoint || endpoint.method === Methods.GET) {
        continue;
      }
      const refusal = failInline({
        message: `Refused: ${path}`,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      const host = document.createElement("div");
      document.body.append(host);
      const root = createRoot(host, { onUncaughtError: () => undefined });
      const show = (saving: boolean): Promise<void> =>
        act(async () => {
          root.render(
            <LoggerProvider locale={defaultLocale}>
              <QueryProvider>
                <AgentAvailabilityProvider availability={availability}>
                  <NavigationStackProvider>
                    <Suspense>
                      <EndpointRenderer
                        endpoint={endpoint}
                        response={saving ? undefined : refusal}
                        isSubmitting={saving}
                        onSubmit={() => undefined}
                        user={user}
                        logger={logger}
                        locale={defaultLocale}
                        platform={Platform.NEXT_PAGE}
                      />
                    </Suspense>
                  </NavigationStackProvider>
                </AgentAvailabilityProvider>
              </QueryProvider>
            </LoggerProvider>,
          );
          await wait(5);
        });
      try {
        await show(true);
        if (host.querySelector('button[type="submit"]')) {
          forms += 1;
          await show(false);
          await act(() => wait(170));
          const times =
            (host.ownerDocument.body.textContent ?? "").split(refusal.message)
              .length - 1;
          if (times === 0) {
            silent.push(path);
          } else if (times > 1) {
            repeated.push(path);
          }
        }
      } catch (error) {
        broken.push(`${path}: ${String(error).slice(0, 120)}`);
      } finally {
        try {
          await act(async () => {
            root.unmount();
          });
        } catch (error) {
          broken.push(`${path} (leaving): ${String(error).slice(0, 120)}`);
        }
        host.remove();
      }
    }

    expect({ silent, repeated, broken }).toEqual({
      silent: [],
      repeated: [],
      broken: [],
    });
    expect(forms).toBeGreaterThan(FEWEST_FORMS);
  }, 600_000);

  // Refused calls retain their original input, including malformed containers.
  it("is shown with the call's own input, whatever shape it has", async () => {
    const { act, Suspense } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { QueryProvider } = await import("../../hooks/query-provider");
    const { NavigationStackProvider } =
      await import("../../hooks/use-navigation-stack");
    const { LoggerProvider } =
      await import("next-vibe/ui/hooks/logger-provider");
    const { AgentAvailabilityProvider } =
      await import("next-vibe/agent/availability/env-availability-store");
    const { getEnvAvailability } =
      await import("next-vibe/agent/availability/env-availability");
    const { EndpointRenderer } = await import("./EndpointRenderer");
    const availability = await getEnvAvailability();
    const broken: string[] = [];
    let cards = 0;

    for (const path of new Set<string>(Object.values(pathToAliasMap))) {
      const endpoint = await getEndpoint(path);
      if (!endpoint) {
        continue;
      }
      const fields = Object.keys(endpoint.formSchema.shape);
      const parsed = endpoint.formSchema.safeParse(
        Object.fromEntries(fields.map((field) => [field, "text"])),
      );
      const lists = (parsed.error?.issues ?? []).flatMap((issue) =>
        issue.code === "invalid_type" &&
        issue.path.length === 1 &&
        ["array", "object", "record"].includes(issue.expected)
          ? [String(issue.path[0])]
          : [],
      );
      if (lists.length === 0) {
        continue;
      }
      cards += 1;
      const host = document.createElement("div");
      document.body.append(host);
      const root = createRoot(host, {
        onUncaughtError: (error) => {
          broken.push(`${path}: ${String(error).slice(0, 120)}`);
        },
      });
      try {
        await act(async () => {
          root.render(
            <LoggerProvider locale={defaultLocale}>
              <QueryProvider>
                <AgentAvailabilityProvider availability={availability}>
                  <NavigationStackProvider>
                    <Suspense>
                      <EndpointRenderer
                        endpoint={endpoint}
                        data={Object.fromEntries(
                          lists.map((field) => [field, "text"]),
                        )}
                        response={undefined}
                        disabled
                        user={user}
                        logger={logger}
                        locale={defaultLocale}
                        platform={Platform.NEXT_PAGE}
                      />
                    </Suspense>
                  </NavigationStackProvider>
                </AgentAvailabilityProvider>
              </QueryProvider>
            </LoggerProvider>,
          );
          // The widget of a tool loads on its own
          await wait(100);
        });
        await act(async () => {
          root.unmount();
        });
      } catch (error) {
        broken.push(`${path}: ${String(error).slice(0, 120)}`);
      }
      host.remove();
    }
    expect([...new Set(broken)]).toEqual([]);
    expect(cards).toBeGreaterThan(FEWEST_CARDS);
  }, 600_000);

  it("defers to a widget line even when it appears later without a page", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { RefusalNotice } = await import("./refusal-notice");
    const refusal = failInline({
      message: "Refused in the terminal",
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const told = async (ownLine: boolean): Promise<void> => {
      const host = document.createElement("div");
      const root = createRoot(host);
      const lines = createRefusalLines();
      if (ownLine) {
        lines.add();
      }
      const page = Object.getOwnPropertyDescriptor(globalThis, "Element");
      Reflect.deleteProperty(globalThis, "Element");
      try {
        await act(async () => {
          root.render(
            <RefusalNotice
              response={refusal}
              isSubmitting={false}
              lines={lines}
            />,
          );
          await wait(5);
        });
        await act(() => wait(170));
        const noticeIsVisible = (): boolean =>
          host.textContent?.includes(refusal.message) === true;
        expect(noticeIsVisible()).toBe(!ownLine);
        if (!ownLine) {
          await act(async () => {
            lines.add();
          });
          expect(noticeIsVisible()).toBe(false);
        }
      } finally {
        if (page) {
          Object.defineProperty(globalThis, "Element", page);
        }
        await act(async () => {
          root.unmount();
        });
      }
    };
    await told(false);
    await told(true);
  });

  it("brings the form's own line into view when a phone shows only the button", async () => {
    const { showRefusalLine } = await import("./refusal-notice");
    const form = document.createElement("form");
    const line = document.createElement("div");
    line.setAttribute("role", "alert");
    line.textContent = "The IBAN is not correct.";
    const own = document.createElement("div");
    form.append(line, own);
    document.body.append(form);
    let moved = 0;
    line.scrollIntoView = (): void => {
      moved += 1;
    };
    const place = (top: number): void => {
      line.getBoundingClientRect = (): DOMRect =>
        Object.assign(new dom.window.DOMRect(0, top, 300, 40));
    };
    place(-400);
    showRefusalLine("The IBAN is not correct.", own);
    expect(moved).toBe(1);
    // A line the person can already read stays where it is.
    place(100);
    showRefusalLine("The IBAN is not correct.", own);
    expect(moved).toBe(1);
    form.remove();
  });

  it("leads to the first field that is wrong and puts the cursor into it", async () => {
    const { showWrongField } = await import("./refusal-notice");
    const form = document.createElement("form");
    const own = document.createElement("div");
    const moved: string[] = [];
    const inputs = ["date", "km", "route"].map((name) => {
      const field = document.createElement("div");
      field.dataset.field = name;
      field.scrollIntoView = (): void => {
        moved.push(name);
      };
      const input = document.createElement("input");
      input.getClientRects = (): DOMRectList =>
        Object.assign([new dom.window.DOMRect(0, 0, 9, 9)], {
          item: () => null,
        });
      field.append(input);
      form.append(field);
      return input;
    });
    form.append(own);
    document.body.append(form);
    try {
      expect(showWrongField(own)).toBe(false);
      inputs[1]?.setAttribute("aria-invalid", "true");
      inputs[2]?.setAttribute("aria-invalid", "true");
      expect(showWrongField(own)).toBe(true);
      expect(moved).toEqual(["km"]);
      expect(document.activeElement).toBe(inputs[1] ?? null);
    } finally {
      form.remove();
    }
  });

  it("leaves when a slower message says the same", async () => {
    const { act } = await import("react");
    const { createRoot } = await import("react-dom/client");
    const { RefusalNotice } = await import("./refusal-notice");
    const refusal = failInline({
      message: "Refused, and a slow toast follows",
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    const host = document.createElement("div");
    const toast = document.createElement("p");
    document.body.append(host);
    const root = createRoot(host);
    try {
      await act(async () => {
        root.render(
          <RefusalNotice
            response={refusal}
            isSubmitting={false}
            lines={createRefusalLines()}
          />,
        );
        await wait(5);
      });
      await act(() => wait(170));
      expect(host.textContent).toContain(refusal.message);
      toast.textContent = refusal.message;
      await act(async () => {
        document.body.append(toast);
        await wait(20);
      });
      expect(host.textContent).toBe("");
    } finally {
      await act(async () => {
        root.unmount();
      });
      host.remove();
      toast.remove();
    }
  });
});
