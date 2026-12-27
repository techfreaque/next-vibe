/**
 * A chat send refused for missing credits is counted with the check that
 * refused it and its numbers, so a wrong refusal is visible in the counts.
 * Requires the dev DB.
 */

import { afterAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leadEngagements, leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { recordServerCreditWall } from "./wall-events";
import { WALL_META } from "./wall-meta";

const leadIds: string[] = [];

afterAll(async () => {
  for (const id of leadIds) {
    await db.delete(leads).where(eq(leads.id, id));
  }
});

it("counts a refused send with model, need and available credits", async () => {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
    })
    .returning({ id: leads.id });
  if (!lead) {
    return expect.unreachable("Expected a fixture lead");
  }
  leadIds.push(lead.id);
  await recordServerCreditWall(
    {
      leadId: lead.id,
      isPublic: true,
      model: "kimi-k3",
      refusal: { gate: "minimum-output", required: 21.5, spendable: 21.1 },
    },
    createEndpointLogger(false, defaultLocale),
  );
  const rows = await db
    .select({ metadata: leadEngagements.metadata })
    .from(leadEngagements)
    .where(eq(leadEngagements.leadId, lead.id));
  expect(rows).toHaveLength(1);
  expect(rows[0]?.metadata).toMatchObject({
    [WALL_META.model]: "kimi-k3",
    [WALL_META.gate]: "minimum-output",
    [WALL_META.required]: 21.5,
    [WALL_META.spendable]: 21.1,
  });
});
