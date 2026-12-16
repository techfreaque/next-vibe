import { beforeAll, expect, it, mock } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { renderToStaticMarkup } from "react-dom/server";

import definition from "../definition";
import type { SignupConfirmationStep } from "./confirmation";
import { normalizeConfirmationNewEmail } from "./confirmation-email";

let ConfirmationStep: typeof SignupConfirmationStep;

beforeAll(async () => {
  const context = {
    ...(await import("next-vibe/unified-ui/_shared/use-widget-context")),
  };
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...context,
    useWidgetLocale: (): typeof locale => locale,
    useWidgetLogger: (): typeof logger => logger,
    useWidgetUser: (): { isPublic: true } => ({ isPublic: true }),
    useWidgetPlatform: (): Platform => Platform.NEXT_PAGE,
  }));
  ({ SignupConfirmationStep: ConfirmationStep } =
    await import("./confirmation"));
});

it("accepts code entry before a status poll answers and keeps address actions gated", () => {
  const html = renderToStaticMarkup(
    <ConfirmationStep pendingId={crypto.randomUUID()} magicLink={false} />,
  );
  expect(html.toLowerCase()).toContain('autocomplete="one-time-code"');
  expect(definition.POST.fields.noFormElement).toBe(true);
  expect(html).toMatch(/<form\b[^>]*><input\b[^>]*id="signup-confirm-input"/);
  expect(html).not.toContain("Resend code");
  expect(html).not.toContain("Wrong address?");
});

it("keeps the link confirmation flow separate from code entry", () => {
  const html = renderToStaticMarkup(
    <ConfirmationStep pendingId={crypto.randomUUID()} magicLink />,
  );
  expect(html).not.toContain("signup-confirm-input");
});

it("rejects malformed email edits client-side and trims/lowercases valid ones before PATCH", () => {
  expect(normalizeConfirmationNewEmail("  User@Example.COM  ")).toBe(
    "user@example.com",
  );
  expect(
    normalizeConfirmationNewEmail("not-an-email-address-of-len-30"),
  ).toBeNull();
  expect(normalizeConfirmationNewEmail("user@domain")).toBeNull();
  expect(normalizeConfirmationNewEmail("user name@example.com")).toBeNull();
  expect(normalizeConfirmationNewEmail("   ")).toBeNull();
});
