/**
 * E2E: client error reporting.
 *  - Real trigger: a client-side logger report (here: the transport failure of
 *    a form validation beacon) is shipped to the server.
 *  - A header submit the /tools frame moves out of the form still sends it.
 *  - The /tools form reports an error by hand.
 *  - A failed endpoint call is persisted to error_logs carrying the page
 *    route and the x-request-id the browser sent (joins client + server rows).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { and, eq, like, sql } from "drizzle-orm";
import { describe, expect } from "vitest";
import { z } from "zod";

import { REQUEST_ID_HEADER_NAME as REQUEST_ID_HEADER } from "@/env/constants";
import engagementEndpoints from "@/leads/events/definition";
import signupEndpoints from "@/user/public/signup/definition";

import { db } from "../../../database";
import { saveAdminReviewScreenshots } from "../../../tooling/testing/e2e/admin-review-screenshots";
import { E2E_LOCALE } from "../../../tooling/testing/e2e/config";
import { useE2E } from "../../../tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "../../../tooling/testing/testing-suite/resolve-test-user";
import type { LoggerMetadata } from "../../types";
import { errorLogs } from "../db";
import clientLogEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = clientLogEndpoints.POST;

async function removeLogs(messagePrefix: string): Promise<void> {
  await db
    .delete(errorLogs)
    .where(like(errorLogs.message, `[client] ${messagePrefix}%`));
}

describe("E2E: client error reporting", () => {
  const e2e = useE2E("vibe/logger/error-monitor/client-log");

  e2e.it("reports an error entered in the form", async ({ open, cleanup, page, loginAs }) => {
    await loginAs(await resolveTestAdminUser());
    const message = `e2e-client-log-${uniqueWord()}: sample browser warning`;
    cleanup(() => removeLogs(message));

    const form = await open(endpoint);
    await form.fill({ level: "warn", message });
    await saveAdminReviewScreenshots(page, "report-client-error", "en-US");
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) return;
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
    if (!result.response.success) return;
    expect(result.response.data.ok).toBe(true);
    expect(await storedLevel(message)).toBe("warn");
  });

  e2e.it("the header submit the /tools frame moves into the control panel sends the form", async ({ open, capture, cleanup, page, loginAs }) => {
    await loginAs(await resolveTestAdminUser());
    const message = `e2e-client-log-header-${uniqueWord()}: header submit`;
    cleanup(() => removeLogs(message));

    const form = await open(endpoint);
    await form.fill({ level: "warn", message });

    // The widget's header action renders in the control panel, outside <form>
    const { t } = scopedTranslation.scopedT(E2E_LOCALE);
    const button = page
      .locator("[data-slot-host]")
      .getByRole("button", { name: t("post.titleShort"), exact: true });
    await button.waitFor({ state: "visible" });
    expect(
      await button.evaluate((el) => el.closest("form") === null),
      "header submit should sit outside the form element",
    ).toBe(true);

    // Clicked like a user: the request goes out with the filled values
    const call = await capture(endpoint, () => button.click());
    expect(call.requestBody).toMatchObject({ level: "warn", message });
    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
    expect(await storedLevel(message)).toBe("warn");
  });

  e2e.it("blocks a report without a message", async ({ open, loginAs }) => {
    await loginAs(await resolveTestAdminUser());
    const form = await open(endpoint);
    await form.fill({ level: "error" });
    const result = await form.submit();
    expect(result.sent).toBe(false);
    if (result.sent) return;
    expect(Object.keys(result.fieldErrors)).toContain("message");
  });

  e2e.it("a client-side logger error is shipped to the server", async ({ page, open, capture, cleanup }) => {
    // Break the form validation beacon so the page's logger reports the failure
    const tracking = engagementEndpoints.POST.path.join("/");
    const sentRequestIds: string[] = [];
    cleanup(async () => {
      const row = await findLogByRequestIds(sentRequestIds);
      if (row) {
        await db.delete(errorLogs).where(eq(errorLogs.id, row.id));
      }
    });
    await page.route(
      (url) => url.pathname.endsWith(`/${tracking}`),
      (route) => {
        if (route.request().method() !== "POST") {
          return route.fallback();
        }
        const requestId = route.request().headers()[REQUEST_ID_HEADER];
        if (requestId) {
          sentRequestIds.push(requestId);
        }
        return route.abort();
      },
    );

    const form = await open(signupEndpoints.POST, { path: SIGNUP_PAGE });
    const call = await capture(endpoint, async () => {
      await form.submit();
    }, 60_000);
    // The shared transport reporter names every write that got no answer.
    expect(call.requestBody).toMatchObject({
      level: "error",
      message: "Endpoint transport failed: POST request",
    });
    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
  });

  e2e.it("a failed endpoint call lands in error_logs with its route and the request id the browser sent", async ({ page, open, cleanup }) => {
    // Break the form validation beacon and remember the correlation id it carried
    const tracking = engagementEndpoints.POST.path.join("/");
    const sentRequestIds: string[] = [];
    await page.route(
      (url) => url.pathname.endsWith(`/${tracking}`),
      (route) => {
        if (route.request().method() !== "POST") {
          return route.fallback();
        }
        const requestId = route.request().headers()[REQUEST_ID_HEADER];
        if (requestId) {
          sentRequestIds.push(requestId);
        }
        return route.abort();
      },
    );

    const form = await open(signupEndpoints.POST, { path: SIGNUP_PAGE });
    await form.submit();

    // The report is fire-and-forget: poll the table until a row carries one
    // of the ids the browser actually put on the wire.
    let found: ErrorLogMatch | undefined;
    const deadline = Date.now() + 60_000;
    while (!found && Date.now() < deadline) {
      found = await findLogByRequestIds(sentRequestIds);
      if (!found) {
        await page.waitForTimeout(500);
      }
    }
    expect(sentRequestIds.length, "beacon never fired").toBeGreaterThan(0);
    expect(found, `no error_logs row for ${sentRequestIds.join(",")}`).toBeDefined();
    if (!found) return;
    const row = found;
    cleanup(async () => {
      await db.delete(errorLogs).where(eq(errorLogs.id, row.id));
    });

    // A client report of the network-loss class, naming the endpoint that failed
    expect(row.message).toBe("[client] Endpoint transport failed: POST request");
    expect(metaField(row.metadata, "endpoint")).toBe(`${tracking}/POST`);
    // Route: sanitized pathname of the page the customer was on
    expect(metaField(row.metadata, "route")?.endsWith(SIGNUP_PAGE)).toBe(true);
    expect(metaField(row.metadata, "platform")).toBe("web");
    // Request id: matches the x-request-id header -> joins to server rows
    expect(sentRequestIds).toContain(metaField(row.metadata, "requestId"));
    // Who hit it: stamped server-side from the session, never from the client
    expect(metaField(row.metadata, "isPublic")).toBe(true);
  });
});

const SIGNUP_PAGE = "/user/signup";

/**
 * Letters only: the error log groups messages by a fingerprint that replaces
 * long numbers and ids, so a timestamp would merge every run into one row.
 */
function uniqueWord(): string {
  return Array.from({ length: 12 }, () =>
    String.fromCodePoint(97 + Math.floor(Math.random() * 26)),
  ).join("");
}

/** Level of the stored report; rows are written by a batched queue, so poll. */
async function storedLevel(message: string): Promise<string | undefined> {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    const [stored] = await db
      .select({ level: errorLogs.level })
      .from(errorLogs)
      .where(eq(errorLogs.message, `[client] ${message}`));
    if (stored) {
      return stored.level;
    }
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 250);
    });
  }
  return undefined;
}

interface ErrorLogMatch {
  id: string;
  message: string;
  metadata: LoggerMetadata[] | null;
}

async function findLogByRequestIds(
  requestIds: string[],
): Promise<ErrorLogMatch | undefined> {
  for (const requestId of requestIds) {
    const [row] = await db
      .select({
        id: errorLogs.id,
        message: errorLogs.message,
        metadata: errorLogs.metadata,
      })
      .from(errorLogs)
      .where(
        and(
          like(errorLogs.message, "[client] %"),
          sql`${errorLogs.metadata}::text like ${`%${requestId}%`}`,
        ),
      )
      .limit(1);
    if (row) {
      return row;
    }
  }
  return undefined;
}

/** The context fields this suite reads off a client report's metadata records. */
const reportContextSchema = z.object({
  endpoint: z.string().optional(),
  route: z.string().nullable().optional(),
  platform: z.string().optional(),
  requestId: z.string().optional(),
  isPublic: z.boolean().optional(),
});
type ReportContext = z.infer<typeof reportContextSchema>;

/** First record in the row's metadata that carries `key`. */
function metaField<TKey extends keyof ReportContext>(
  metadata: LoggerMetadata[] | null,
  key: TKey,
): ReportContext[TKey] | undefined {
  for (const m of metadata ?? []) {
    const parsed = reportContextSchema.safeParse(m);
    if (parsed.success && parsed.data[key] !== undefined) {
      return parsed.data[key];
    }
  }
  return undefined;
}
