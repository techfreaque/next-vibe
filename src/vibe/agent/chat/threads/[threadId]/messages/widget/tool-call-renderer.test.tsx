/// <reference path="../../../../../../unified-ui/hooks/jsdom.d.ts" />

/** An approval card shows what Confirm will run, and names what cannot run. */
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { FieldValues } from "react-hook-form";

import { SUPPORT_TICKET_ADMIN_UPDATE_ALIAS } from "@/contact/tickets/constants";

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

async function openCard(args: Record<string, WidgetData>): Promise<{
  text: string;
  all: string;
  unshown: string | undefined;
  confirmed: FieldValues | undefined;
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
  const confirmations: FieldValues[] = [];
  await act(async () =>
    root.render(
      <QueryClientProvider client={queryClient}>
        <LoggerProvider locale={defaultLocale}>
        <ToolCallRenderer
          toolCall={{
            toolCallId: "call",
            toolName: SUPPORT_TICKET_ADMIN_UPDATE_ALIAS,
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
          onConfirm={(values) => confirmations.push(values)}
        />
        </LoggerProvider>
      </QueryClientProvider>,
    ),
  );
  for (
    let tries = 0;
    tries < 100 && !container.querySelector("[role=combobox]");
    tries++
  ) {
    await act(async () => {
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
  return { text, all, unshown, confirmed: confirmations[0] };
}

it("shows the value a short word stands for and confirms that value", async () => {
  const card = await openCard({ ticketId: "T-1", priority: "high" });
  expect(card.text).toContain("High");
  expect(card.unshown ?? "").not.toContain("does not accept");
  expect(String(card.confirmed?.priority)).toEndWith(".high");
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
