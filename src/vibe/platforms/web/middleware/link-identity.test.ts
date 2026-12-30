/**
 * A link never decides who the visitor is, whatever id it carries.
 * Requires the dev DB, like the other lead tests.
 */

import { afterAll, beforeAll, expect, it } from "bun:test";
import { inArray } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { EmailService } from "@/leads/campaigns/emails";
import { buildUnsubscribeUrl } from "@/leads/lifecycle/emails";
import { LeadTrackingRepository } from "@/leads/tracking/repository";

import { defaultLocale } from "../../../core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "../../../core/i18n/core/language-utils";
import { db } from "../../../database";
import { leads } from "../../../identity/lead/db";
import { LeadSource, LeadStatus } from "../../../identity/lead/enum";
import { middleware } from "./index";

const ORIGIN = "https://example.test";
const owner = crypto.randomUUID();
const created: string[] = [owner];

beforeAll(async () => {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  await db.insert(leads).values({
    id: owner,
    businessName: "",
    status: LeadStatus.WEBSITE_USER,
    source: LeadSource.WEBSITE,
    country,
    language,
  });
});

afterAll(async () => {
  await db.delete(leads).where(inArray(leads.id, created));
});

async function open(url: string, cookie = ""): Promise<string | undefined> {
  const response = await middleware(
    new NextRequest(new URL(url, ORIGIN), {
      headers: {
        cookie,
        "accept-language": "en-US,en;q=0.9",
        "user-agent": `Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0 ${owner}`,
        "x-forwarded-for": "198.51.100.231",
      },
    }),
    {
      defaultLocale,
      allowMixedLocales: true,
      supportedLocales: [defaultLocale],
    },
  );
  const leadId = response.cookies.get(LEAD_ID_COOKIE_NAME)?.value;
  if (leadId && leadId !== owner) {
    created.push(leadId);
  }
  return leadId;
}

it("gives a browser without a visitor id its own, not the link's", async () => {
  for (const param of ["id", "leadId", "lead_id"]) {
    for (const cookie of ["", `${LEAD_ID_COOKIE_NAME}=${crypto.randomUUID()}`]) {
      const leadId = await open(
        `/${defaultLocale}/story/newsletter?${param}=${owner}`,
        cookie,
      );
      expect(leadId, `${param} ${cookie}`).toBeDefined();
      expect(leadId, `${param} ${cookie}`).not.toBe(owner);
    }
  }
});

it("puts no visitor id into unsubscribe links, and names it for click counts", () => {
  const email = "reader@example.invalid";
  for (const url of [
    buildUnsubscribeUrl(ORIGIN, defaultLocale, email),
    new EmailService().generateUnsubscribeUrl(ORIGIN, email, defaultLocale),
  ]) {
    expect(url).toBe(
      `${ORIGIN}/story/newsletter/unsubscribe/${encodeURIComponent(email)}?lang=${defaultLocale}`,
    );
  }
  // The tracking page reads `leadId`; under another name no click counted.
  const click = new URL(
    LeadTrackingRepository.generateCampaignTrackingUrl(
      ORIGIN,
      owner,
      crypto.randomUUID(),
      "initial",
      defaultLocale,
    ),
  );
  expect(click.searchParams.get("leadId")).toBe(owner);
  expect(click.searchParams.has("id")).toBe(false);
});
