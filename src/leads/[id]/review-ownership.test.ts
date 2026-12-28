import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { success } from "next-vibe/core/route/response.schema";
import { LeadSource } from "next-vibe/identity/lead/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { createTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import { NewsletterSubscriptionStatus } from "@/newsletter/enum";

import definition, { type LeadGetResponseOutput } from "./definition";
import { LeadAccountAssociation, LeadJourneyEvent } from "./enum";
import type { LeadDetailRepository as LeadDetailRepositoryType } from "./repository";

let pg: PGlite;
const { lead } = definition.GET.responseSchema.parse(
  definition.GET.examples.responses?.default,
);
const primary = lead.basicInfo.id;
const related = lead.linkedLeads[0].linkedLeadId;
const outside = "550e8400-e29b-41d4-a716-446655440099";
const linkedAccount = "123e4567-e89b-12d3-a456-426614174001";
const conversionAccount = "123e4567-e89b-12d3-a456-426614174002";
const attributedAccount = "123e4567-e89b-12d3-a456-426614174003";
const outsideAccount = "123e4567-e89b-12d3-a456-426614174004";
const optOutAt = "2024-01-20T11:15:00.000Z";

mock.module("next-vibe/identity/lead/repository", () => ({
  LeadsRepository: {
    getLeadById: async (): Promise<ResponseType<LeadGetResponseOutput>> =>
      success({ lead }),
  },
}));

let LeadDetailRepository: typeof LeadDetailRepositoryType;
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  pg = await createTestDatabase();
  mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
  ({ LeadDetailRepository } = await import("./repository"));
  await pg.query(
    `INSERT INTO users (id, email, public_name, private_name, password, locale) VALUES
     ($1, 'linked@example.invalid', 'Linked account', 'Fixture', 'x', 'en-GLOBAL'),
     ($2, 'converted@example.invalid', 'Conversion account', 'Fixture', 'x', 'en-GLOBAL'),
     ($3, 'attributed@example.invalid', 'Attribution account', 'Fixture', 'x', 'en-GLOBAL'),
     ($4, 'unrelated@example.invalid', 'Unrelated account', 'Fixture', 'x', 'en-GLOBAL')`,
    [linkedAccount, conversionAccount, attributedAccount, outsideAccount],
  );
  await pg.query(
    `INSERT INTO leads (id, source, converted_user_id, converted_at, business_name, country, language)
     VALUES ($1, $4, NULL, NULL, 'Fixture', 'US', 'en'),
            ($2, $4, $5, $6, 'Fixture', 'US', 'en'),
            ($3, $4, NULL, NULL, 'Fixture', 'US', 'en')`,
    [
      primary,
      related,
      outside,
      LeadSource.WEBSITE,
      conversionAccount,
      optOutAt,
    ],
  );
  await pg.query(
    `INSERT INTO growth_journeys (lead_id, user_id, first_touch_at, first_channel, last_touch_at, last_channel, first_channel_type, last_channel_type)
     VALUES ($1, $2, $3, 'direct', $3, 'direct', 'enums.channelType.direct', 'enums.channelType.direct')`,
    [related, attributedAccount, optOutAt],
  );
  await pg.query(
    `INSERT INTO user_lead_links (lead_id, user_id, link_reason, linked_at)
     VALUES ($1, $2, 'signup', $5), ($3, $2, 'login', $5), ($3, $4, 'signup', $5)`,
    [related, linkedAccount, outside, outsideAccount, optOutAt],
  );
  await pg.query(
    `INSERT INTO credit_wallets (lead_id, user_id) VALUES
     (NULL, $1), (NULL, $2), (NULL, $3), (NULL, $4), ($5, NULL)`,
    [
      linkedAccount,
      conversionAccount,
      attributedAccount,
      outsideAccount,
      outside,
    ],
  );
  await pg.query(
    `INSERT INTO newsletter_subscriptions
       (email, lead_id, user_id, status, marketing_consent, unsubscribed_date)
     VALUES
       ('linked@example.invalid', NULL, $1, $4, false, $5),
       ('unrelated@example.invalid', NULL, $2, $4, false, $5),
       ('outside-lead@example.invalid', $3, NULL, $4, false, $5),
       ('outside-lead-same-user@example.invalid', $3, $1, $4, false, $5)`,
    [
      linkedAccount,
      outsideAccount,
      outside,
      NewsletterSubscriptionStatus.UNSUBSCRIBED,
      optOutAt,
    ],
  );
});

afterAll(async () => {
  await pg.close();
});

test("finds user-only records through direct associations without traversing accounts to other leads", async () => {
  const result = await LeadDetailRepository.getLead(
    primary,
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  if (!result.success) {
    return;
  }
  const { review } = definition.GET.responseSchema.parse(result.data);
  expect(
    review?.accountAssociations?.map(
      ({ leadId, userId, association, publicName }) => ({
        leadId,
        userId,
        association,
        publicName,
      }),
    ),
  ).toEqual([
    {
      leadId: related,
      userId: linkedAccount,
      association: LeadAccountAssociation.LINK,
      publicName: "Linked account",
    },
    {
      leadId: related,
      userId: conversionAccount,
      association: LeadAccountAssociation.CONVERSION,
      publicName: "Conversion account",
    },
    {
      leadId: related,
      userId: attributedAccount,
      association: LeadAccountAssociation.ATTRIBUTION,
      publicName: "Attribution account",
    },
  ]);
  expect(
    review?.wallets
      .map(({ leadId, userId }) => ({ leadId, userId }))
      .toSorted((a, b) => (a.userId ?? "").localeCompare(b.userId ?? "")),
  ).toEqual([
    { leadId: null, userId: linkedAccount },
    { leadId: null, userId: conversionAccount },
    { leadId: null, userId: attributedAccount },
  ]);
  expect(
    review?.newsletter.map(({ leadId, userId, email, unsubscribedDate }) => ({
      leadId,
      userId,
      email,
      unsubscribedDate: unsubscribedDate?.toISOString(),
    })),
  ).toEqual([
    {
      leadId: null,
      userId: linkedAccount,
      email: "linked@example.invalid",
      unsubscribedDate: optOutAt,
    },
  ]);
  expect(
    review?.events.some(
      ({ kind }) => kind === LeadJourneyEvent.NEWSLETTER_UNSUBSCRIBED,
    ),
  ).toBe(false);
  expect(
    review?.events.some(({ kind }) => kind === LeadJourneyEvent.FIRST_TOUCH),
  ).toBe(false);
});
