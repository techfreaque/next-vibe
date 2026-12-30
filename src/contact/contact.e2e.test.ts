/**
 * E2E: contact form on the help page. (Marketing pages load the same form only
 * once it is scrolled near.)
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import contactEndpoints from "./definition";
import { ContactPriority, ContactSubject } from "./enum";
import { scopedTranslation } from "./i18n";

const endpoint = contactEndpoints.POST;
const CONTACT_PAGE = "/help";
const PNG =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

describe("E2E: contact form", () => {
  const e2e = useE2E("contact");

  e2e.it("flags an invisible-only message before sending", async ({ open, uniqueEmail }) => {
    const form = await open(endpoint, { path: CONTACT_PAGE });
    await form.fill({
      name: "E2E Contact",
      email: uniqueEmail("contact-invisible"),
      message: "\u200B\u200C\u200D\uFEFF\u2060".repeat(3),
    });

    const result = await form.submit();
    expect(result.sent).toBe(false);
    if (result.sent) return;
    expect(result.blockedBy).toBe("app");
    expect(result.fieldErrors).toEqual({
      message: scopedTranslation.scopedT(defaultLocale).t("errors.validation.messageEmpty"),
    });
  });

  e2e.it("sends a message with subject and priority picked from the dropdowns", async ({ open, uniqueEmail }) => {
    const form = await open(endpoint, { path: CONTACT_PAGE });
    await form.fill({
      name: "E2E Contact",
      email: uniqueEmail("contact"),
      subject: ContactSubject.FEATURE_REQUEST,
      message: "End-to-end test message. Please ignore — sent by the E2E suite.",
      priority: ContactPriority.HIGH,
    });

    // submit() also asserts the request body carries both enum values
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
  });

  e2e.it("sends a picture with the message and holds back a file it cannot send", async ({ open, page, uniqueEmail }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const form = await open(endpoint, { path: CONTACT_PAGE });
    await form.fill({
      name: "E2E Contact",
      email: uniqueEmail("contact-file"),
      message: "End-to-end test message with a picture. Please ignore.",
    });
    const picker = page.locator('input[type="file"]').first();
    const send = page.getByRole("button", {
      name: scopedTranslation.scopedT(defaultLocale).t("form.submitButton.label"),
      exact: true,
    });
    await picker.setInputFiles({ name: "tool.exe", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
    await page.getByRole("alert").first().waitFor();
    expect(await send.isDisabled()).toBe(true);
    await picker.setInputFiles({ name: "screenshot.png", mimeType: "image/png", buffer: Buffer.from(PNG, "base64") });
    await page.getByText("screenshot.png").waitFor();
    const shots = process.env["CONTACT_SCREENSHOTS"];
    if (shots) {
      await send.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${shots}/form-phone.png` });
    }

    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
  });

  e2e.it("flags a message that is too short before sending", async ({ open, uniqueEmail }) => {
    const form = await open(endpoint, { path: CONTACT_PAGE });
    await form.fill({
      name: "E2E Contact",
      email: uniqueEmail("contact-short"),
      message: "short",
    });

    const result = await form.submit();
    expect(result.sent).toBe(false);
    if (result.sent) return;
    expect(result.blockedBy).toBe("app");
    expect(Object.keys(result.fieldErrors)).toEqual(["message"]);
  });

  // The page's code loads for seconds on a slow phone. A press on Send before
  // that is held and replayed; the preselected subject must survive it.
  for (const locale of [defaultLocale, "de-DE"] as const) {
    e2e.it(`sends a message submitted before the page is ready, once (${locale})`, async ({ page, goto, uniqueEmail }) => {
      const email = uniqueEmail("contact-early");
      const sent: (string | null)[] = [];
      await page.route(`**/api/*/${endpoint.path.join("/")}`, async (route) => {
        sent.push(route.request().postData());
        await route.fulfill({
          json: { success: true, data: endpoint.examples.responses.default },
        });
      });
      let released = false;
      await page.route("**/*", async (route) => {
        if (route.request().resourceType() === "script" && !released) {
          await new Promise<void>((resolve) => {
            setTimeout(resolve, 2_500);
          });
        }
        await route.fallback();
      });
      const loaded = goto("/help", locale);
      const form = page.locator("form").filter({
        has: page.locator('textarea[name="message"]'),
      });
      await form.locator('[name="name"]').fill("E2E Early");
      await form.locator('[name="email"]').fill(email);
      await form.locator('[name="message"]').fill("Pressed Send while the page was still loading.");
      const send = form.locator('button[type="submit"]');
      await send.click();
      await send.click();
      expect(await form.getAttribute("data-hydrated")).toBeNull();
      expect(sent).toEqual([]);
      const firstSend = page.waitForRequest(
        (request) =>
          request.method() === "POST" &&
          request.url().endsWith(`/api/${locale}/${endpoint.path.join("/")}`),
        { timeout: 60_000 },
      );
      released = true;
      await loaded;
      await firstSend;
      // Long enough for a second send to show up.
      await page.waitForTimeout(2_000);
      expect(sent).toHaveLength(1);
      expect(JSON.parse(sent[0] ?? "null")).toMatchObject({
        name: "E2E Early",
        email,
        subject: ContactSubject.HELP_SUPPORT,
        message: "Pressed Send while the page was still loading.",
      });
      expect(new URL(page.url()).search).toBe("");
    });
  }
});
