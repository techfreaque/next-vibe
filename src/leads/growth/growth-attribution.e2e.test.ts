/** Tagged browser arrivals and the privacy objection through the public pages. */
import { eq, inArray } from "drizzle-orm";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import {
  E2E_LOCALE,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { growthJourneys, growthVisits } from "./db";

describe("E2E: growth attribution", () => {
  const e2e = useE2E("leads/growth/attribution");

  e2e.it(
    "records a tagged landing and keeps the first and last campaign touches",
    async ({ goto, page, uniqueEmail, cleanup }) => {
      const run = uniqueEmail("growth").split("@")[0];
      const first = `first.${run}`;
      const last = `last.${run}`;
      await page.goto(
        `${resolveE2EBaseUrl()}/${E2E_LOCALE}/story/about-us?utm_source=outreach&utm_content=x&utm_campaign=${first}&secret=do-not-store`,
        { referer: "https://www.google.com/search?q=do-not-store" },
      );
      const leadId = (await page.context().cookies()).find(
        ({ name }) => name === LEAD_ID_COOKIE_NAME,
      )?.value;
      if (!leadId) {
        return expect.fail("Expected the browser's visitor record");
      }
      cleanup(async () => {
        await db.delete(leads).where(eq(leads.id, leadId));
      });
      const landingPath = new URL(page.url()).pathname;

      await goto(`/story/about-us?utm_source=chatgpt&utm_campaign=${last}`);
      const [journey] = await db
        .select()
        .from(growthJourneys)
        .where(eq(growthJourneys.leadId, leadId));
      expect(journey).toMatchObject({
        firstCampaign: first,
        firstContent: "x",
        firstReferrerHost: "google.com",
        firstReferrerUrl: null,
        firstLandingPath: landingPath,
        lastCampaign: last,
        lastSource: "chatgpt",
      });

      const visits = await db
        .select({
          campaign: growthVisits.campaign,
          landing: growthVisits.landingPath,
        })
        .from(growthVisits)
        .where(inArray(growthVisits.campaign, [first, last]))
        .orderBy(growthVisits.visitedAt);
      expect(visits).toEqual([
        { campaign: first, landing: landingPath },
        { campaign: last, landing: landingPath },
      ]);
    },
  );

  e2e.it(
    "stops recording new arrivals after a privacy objection",
    async ({ goto, page, uniqueEmail, cleanup }) => {
      const run = uniqueEmail("objection").split("@")[0];
      const before = `before.${run}`;
      const after = `after.${run}`;
      await goto(`/story/about-us?utm_source=e2e&utm_campaign=${before}`);
      const leadId = (await page.context().cookies()).find(
        ({ name }) => name === LEAD_ID_COOKIE_NAME,
      )?.value;
      if (!leadId) {
        return expect.fail("Expected the browser's visitor record");
      }
      cleanup(async () => {
        await db.delete(leads).where(eq(leads.id, leadId));
      });
      await goto("/story/privacy-policy#visit-measurement");
      await page
        .getByRole("button", { name: "Do not measure my visits" })
        .click();
      await page
        .getByText("Visit measurement is off for this browser.")
        .waitFor();
      await goto(`/story/about-us?utm_source=e2e&utm_campaign=${after}`);
      const visits = await db
        .select({ campaign: growthVisits.campaign })
        .from(growthVisits)
        .where(inArray(growthVisits.campaign, [before, after]));
      expect(visits.map((visit) => visit.campaign)).toEqual([before]);
    },
  );
});
