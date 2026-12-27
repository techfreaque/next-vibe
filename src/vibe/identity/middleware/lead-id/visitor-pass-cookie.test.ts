/** Requires the dev DB, like the other lead tests. */

import { afterAll, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME, VISITOR_PASS_COOKIE_NAME } from "@/env/constants";

import { defaultLocale } from "../../../core/i18n/core/config";
import { db } from "../../../database";
import { leads } from "../../lead/db";
import { awaitPendingIpLink } from "../../lead/middleware-ops";
import { readVisitorPass } from "../../lead/visitor-pass";
import { createLeadId, leadCookieResponse } from "./index";

const created = new Set<string>();

afterAll(async () => {
  // Provisioning returns before the same-IP link writer finishes locking leads.
  await Promise.all([...created].map(awaitPendingIpLink));
  await db.delete(leads).where(inArray(leads.id, [...created]));
});

async function visit(path: string): Promise<{
  leadId: string;
  pass: ReturnType<NextRequest["cookies"]["get"]>;
}> {
  const response = await createLeadId(
    new NextRequest(`https://example.test${path}`, {
      headers: {
        "user-agent": `Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0 ${path}`,
        "accept-language": "hi-IN,hi;q=0.9,en-US;q=0.8",
        "x-real-ip": "198.51.100.23",
      },
    }),
    defaultLocale,
    performance.now() + 20_000,
  );
  const leadId = response.cookies.get(LEAD_ID_COOKIE_NAME)?.value ?? "";
  if (leadId) {
    created.add(leadId);
  }
  return { leadId, pass: response.cookies.get(VISITOR_PASS_COOKIE_NAME) };
}

it("gives a new browser visitor a pass for its own record", async () => {
  const first = await visit(`/${defaultLocale}/pass-${crypto.randomUUID()}`);
  expect(first.pass).toMatchObject({ httpOnly: true, sameSite: "lax" });
  const pass = readVisitorPass(first.pass?.value);
  const [row] = await db.select().from(leads).where(eq(leads.id, first.leadId));
  expect(pass).toEqual({ leadId: first.leadId, version: row.passVersion });
  // Visit classification reads these.
  expect(row.acceptLanguage).toBe("hi");
  expect(row.acceptLanguages).toBe("hi-IN,hi,en-US");
  expect(row.metadata["browserSession"]).toBe(true);
});

it("gives no pass for a record two callers can share", async () => {
  const path = `/api/${defaultLocale}/pass-${crypto.randomUUID()}`;
  const [first, second] = [await visit(path), await visit(path)];
  expect(second.leadId).toBe(first.leadId);
  expect([first.pass, second.pass]).toEqual([undefined, undefined]);
});

it("sets no pass unless the caller proved the visitor", () => {
  const response = leadCookieResponse(
    new NextRequest("https://example.test/"),
    crypto.randomUUID(),
  );
  expect(response.cookies.get(LEAD_ID_COOKIE_NAME)).toBeDefined();
  expect(response.cookies.get(VISITOR_PASS_COOKIE_NAME)).toBeUndefined();
});
