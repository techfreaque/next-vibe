/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

/** An approval card shows what Confirm will run, and names what cannot run. */
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { SUPPORT_TICKET_ADMIN_UPDATE_ALIAS } from "@/contact/tickets/constants";

import type { HelpToolParameters } from "../../../../../../help-tool/definition";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "http://localhost/en-US/threads",
  pretendToBeVisual: true,
});
const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [UserPermissionRole.ADMIN],
};

/** What the other instance says about its tool, if it says anything. */
let described: HelpToolParameters;

beforeAll(async () => {
  const help = { ...(await import("../../../../../../help-tool/hooks")) };
  void mock.module("../../../../../../help-tool/hooks", () => ({
    ...help,
    useInstanceToolInput: (target: { instanceId: string } | undefined) => ({
      parameters: target ? described : undefined,
      isLoading: false,
    }),
  }));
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

function type(input: HTMLInputElement | null, value: string): void {
  if (!input) {
    return;
  }
  Object.getOwnPropertyDescriptor(
    dom.window.HTMLInputElement.prototype,
    "value",
  )?.set?.call(input, value);
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  input.dispatchEvent(new dom.window.FocusEvent("focusout", { bubbles: true }));
}

async function openCard(
  args: Record<string, WidgetData>,
  {
    toolName = SUPPORT_TICKET_ADMIN_UPDATE_ALIAS,
    ready = "[role=combobox]",
    edit,
  }: {
    toolName?: string;
    /** Drawn once the card is complete. */
    ready?: string;
    edit?: (card: HTMLElement) => void;
  } = {},
): Promise<{
  text: string;
  all: string;
  unshown: string | undefined;
  /** How often Confirm went out. */
  confirmations: number;
  /** The request it carried: none when nobody edited the card. */
  confirmed: Record<string, WidgetData> | undefined;
}> {
  const { act } = await import("react");
  const { createRoot } = await import("react-dom/client");
  const { QueryClientProvider } = await import("@tanstack/react-query");
  const { queryClient } =
    await import("../../../../../../unified-ui/hooks/store");
  const { LoggerProvider } = await import("next-vibe/ui/hooks/logger-provider");
  const { ToolCallRenderer } = await import("./tool-call-renderer");
  const container = dom.window.document.body.appendChild(
    dom.window.document.createElement("div"),
  );
  const root = createRoot(container);
  const confirmations: (Record<string, WidgetData> | undefined)[] = [];
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <LoggerProvider locale={defaultLocale}>
        <ToolCallRenderer
          toolCall={{
            toolCallId: "call",
            toolName,
            args,
            requiresConfirmation: true,
            waitingForConfirmation: true,
            isConfirmed: false,
          }}
          threadId="00000000-0000-4000-8000-000000000003"
          messageId="00000000-0000-4000-8000-000000000004"
          user={user}
          locale={defaultLocale}
          logger={logger}
          onConfirm={(approved) => confirmations.push(approved?.request)}
        />
        </LoggerProvider>
      </QueryClientProvider>,
    ),
  );
  for (
    let tries = 0;
    tries < 100 && !container.querySelector(ready);
    tries++
  ) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  }
  if (edit) {
    await act(async () => {
      edit(container);
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  }
  const unshown =
    container.querySelector('[data-testid="tool-unshown-values"]')
      ?.textContent ?? undefined;
  const text = [...container.querySelectorAll("[role=combobox]")]
    .map((box) => box.textContent)
    .join("|");
  const all = container.textContent ?? "";
  await act(async () =>
    container
      .querySelector<HTMLElement>('[data-testid="tool-confirm-button"]')
      ?.click(),
  );
  await act(async () => root.unmount());
  container.remove();
  return {
    text,
    all,
    unshown,
    confirmations: confirmations.length,
    confirmed: confirmations[0],
  };
}

it("shows the value a short word stands for and sends no request without an edit", async () => {
  const card = await openCard({ ticketId: "T-1", priority: "high" });
  expect(card.text).toContain("High");
  expect(card.unshown ?? "").not.toContain("does not accept");
  expect(card.confirmations).toBe(1);
  expect(card.confirmed).toBeUndefined();
});

it("names a value the tool cannot read and one it has no field for", async () => {
  const card = await openCard({
    ticketId: "T-1",
    priority: "very urgent",
    reason: "Customer is waiting.",
  });
  expect(card.unshown).toContain("very urgent");
  // Also at the field itself, which cannot draw the value.
  expect(card.all).toContain('"very urgent": The tool does not accept');
  expect(card.unshown).toContain("Customer is waiting.");
  expect(card.unshown?.split("does not accept")).toHaveLength(3);
});

const removeB = (card: HTMLElement): void =>
  card.querySelector<HTMLElement>('[aria-label="Remove /b.md"]')?.click();

it("hands over the list as it was shortened", async () => {
  const card = await openCard(
    { paths: ["/a.md", "/b.md"] },
    {
      toolName: "cortex-exists",
      ready: '[aria-label="Remove /b.md"]',
      edit: removeB,
    },
  );
  expect(card.confirmed).toEqual({ paths: ["/a.md"] });
});

it("hands over an edit of a wrapped call inside that call", async () => {
  const card = await openCard(
    { toolName: "cortex-exists", input: { paths: ["/a.md", "/b.md"] } },
    {
      toolName: "execute-tool",
      ready: '[aria-label="Remove /b.md"]',
      edit: removeB,
    },
  );
  expect(card.confirmed).toEqual({
    toolName: "cortex-exists",
    input: { paths: ["/a.md"] },
  });
});

it("shows the defaults of a tool that reads data and hands over what was typed", async () => {
  const card = await openCard(
    { query: "a", maxResults: 3 },
    {
      toolName: "cortex-search",
      ready: "input[name=query]",
      edit: (drawn) => {
        type(drawn.querySelector("input[name=query]"), "b");
        type(drawn.querySelector("input[name=maxResults]"), "");
      },
    },
  );
  expect(card.all).toContain("Search: b");
  // The emptied limit falls back to its default: that is said, and sent.
  expect(card.unshown).toContain("20");
  expect(card.confirmed).toEqual({ query: "b", path: "/", maxResults: 20 });
});

it("judges the values for another instance by what that instance says", async () => {
  const args = { paths: ["/a.md"], deep: true };
  const open = () =>
    openCard(args, {
      toolName: "peer__cortex-exists",
      ready: '[data-testid="tool-unshown-values"]',
    });
  described = undefined;
  const unknown = await open();
  expect(unknown.unshown).toContain("Only that instance can say");
  expect(unknown.confirmations).toBe(1);
  expect(unknown.confirmed).toBeUndefined();

  const paths = { type: "array", items: { type: "string" } };
  described = { type: "object", properties: { paths } };
  expect((await open()).unshown).toContain("does not accept");

  described = {
    type: "object",
    properties: {
      paths,
      deep: { type: "boolean" },
      depth: { type: "integer", default: 4 },
    },
  };
  const known = await open();
  expect(known.unshown).toContain("deep");
  expect(known.unshown).not.toContain("instance");
  expect(known.unshown).not.toContain("does not accept");
  // A default only the other version has is on the card as well.
  expect(known.unshown).toContain("depth");
  expect(known.confirmations).toBe(1);
  expect(known.confirmed).toBeUndefined();
});
