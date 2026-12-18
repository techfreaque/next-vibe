import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { leadEngagements, leads } from "next-vibe/identity/lead/db";
import {
  EngagementTypes,
  LeadSource,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

const pg = new PGlite();
const mockDb = drizzle(pg);
mock.module("next-vibe/database", () => ({
  db: mockDb,
  rawPool: {
    query: async (): Promise<void> => undefined,
    totalCount: 0,
    idleCount: 0,
    waitingCount: 0,
    ending: false,
    ended: false,
    end: async (): Promise<void> => undefined,
  },
  isPglite: true,
  jsonbBool: (): boolean => true,
  supportsAdvancedSql: (): boolean => true,
  getLivePgliteClient: (): null => null,
  pgliteClient: null,
  retryPgliteOperation: async <T>(fn: () => Promise<T>): Promise<T> => fn(),
  serialisePgliteAccess: async <T>(fn: () => Promise<T>): Promise<T> => fn(),
  describeAppPoolCheckouts: (): undefined => undefined,
  getLongRunningDb: () => mockDb,
  trackPendingDbWork: (): undefined => undefined,
  closeDatabase: async (): Promise<void> => undefined,
  reopenDatabase: (): undefined => undefined,
}));
// mock.module replaces the whole module for every importer, so each mock must
// list every export the import graph uses (related-pool.ts needs
// crawlerUserAgent), or the import fails with "Export named ... not found".
mock.module("@/leads/geo/asn/lookup", () => ({
  hostingAsnForIp: async (): Promise<null> => null,
  hostingIdentityLookup: async (): Promise<() => null> => () => null,
}));
mock.module("@/leads/geo/lookup", () => ({
  geoCountryForIp: async (): Promise<string | null> => "IN",
}));
mock.module("@/credits/anti-farming/crawler", () => ({
  crawlerUserAgent: (): boolean => false,
  recordCrawlerLeadSignal: async (): Promise<void> => undefined,
}));

const logger = createEndpointLogger(false, defaultLocale);

const leadUuid = (n: number): string =>
  `00000000-0000-4000-8200-${n.toString().padStart(12, "0")}`;

function makeWebRequest(headers: Record<string, string>): NextRequest {
  return new NextRequest("https://unbottled.ai/api/en-US/leads/tracking", {
    method: "POST",
    headers,
  });
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE leads (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text UNIQUE,
      business_name text NOT NULL DEFAULT '',
      contact_name text,
      phone text,
      website text,
      country text NOT NULL DEFAULT 'US',
      language text NOT NULL DEFAULT 'en',
      ip_address text,
      geo_country text,
      accept_language text,
      accept_languages text,
      user_agent text,
      device_type text,
      browser text,
      os text,
      is_bot boolean NOT NULL DEFAULT false,
      referral_code text,
      skill_id text,
      status text NOT NULL DEFAULT '${LeadStatus.WEBSITE_USER}',
      source text NOT NULL DEFAULT '${LeadSource.WEBSITE}',
      notes text,
      uncensored_consent_at timestamp,
      uncensored_consent_version integer,
      public_rules_accepted_at timestamp,
      public_rules_version integer,
      uncensored_underage_at timestamp,
      converted_user_id uuid,
      converted_at timestamp,
      signed_up_at timestamp,
      subscription_confirmed_at timestamp,
      bounced_at timestamp,
      invalid_at timestamp,
      current_campaign_stage text DEFAULT 'enums.emailCampaignStage.notStarted',
      email_journey_variant text,
      campaign_started_at timestamp,
      emails_sent integer NOT NULL DEFAULT 0,
      last_email_sent_at timestamp,
      unsubscribed_at timestamp,
      emails_opened integer NOT NULL DEFAULT 0,
      emails_clicked integer NOT NULL DEFAULT 0,
      last_engagement_at timestamp,
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE lead_engagements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id uuid NOT NULL,
      campaign_id uuid,
      engagement_type text NOT NULL,
      ip_address text,
      user_agent text,
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
      client_request_id text,
      timestamp timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE UNIQUE INDEX uq_lead_engagements_client_request
      ON lead_engagements (lead_id, client_request_id)
      WHERE client_request_id IS NOT NULL;
    CREATE TABLE email_campaigns (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id uuid NOT NULL,
      campaign_type text NOT NULL DEFAULT 'enums.campaignType.leadCampaign',
      stage text NOT NULL DEFAULT 'enums.emailCampaignStage.notStarted',
      journey_variant text NOT NULL DEFAULT 'enums.emailJourneyVariant.uncensoredConvert',
      subject text NOT NULL DEFAULT '',
      template_name text NOT NULL DEFAULT '',
      scheduled_at timestamp NOT NULL DEFAULT now(),
      sent_at timestamp,
      status text NOT NULL DEFAULT 'enums.messageStatus.pending',
      email_provider text,
      external_id text,
      smtp_account_id uuid,
      opened_at timestamp,
      clicked_at timestamp,
      unsubscribed_at timestamp,
      bounced_at timestamp,
      error text,
      retry_count integer NOT NULL DEFAULT 0,
      metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE lead_lead_links (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id_1 uuid NOT NULL,
      lead_id_2 uuid NOT NULL,
      link_reason text NOT NULL,
      linked_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE user_lead_links (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL,
      lead_id uuid NOT NULL,
      link_reason text NOT NULL,
      linked_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE users (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      email text NOT NULL DEFAULT '',
      public_name text NOT NULL DEFAULT ''
    );
    CREATE TABLE referral_codes (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      code text NOT NULL DEFAULT '',
      label text,
      owner_user_id uuid
    );
    CREATE TABLE lead_referrals (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      lead_id uuid NOT NULL,
      referral_code_id uuid NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    );
  `);
});

afterAll(async () => {
  await pg.close();
});

describe("LeadTrackingRepository Accept-Language extraction", () => {
  test("extracts normalized primary + q-ordered top 3 for web requests only and ignores other headers", async () => {
    const { LeadTrackingRepository } = await import("./repository");
    const request = makeWebRequest({
      "accept-language": "en;q=0.5, hi-in;q=0.9, en_US;q=0.8, fr-FR;q=0.7",
      "user-agent": "Mozilla/5.0 Chrome/142.0 Safari/537.36",
      "x-forwarded-for": "198.51.100.10",
      "x-custom-language": "de-DE",
      "accept-encoding": "gzip, br",
      cookie: "locale=de-DE",
    });

    for (const webPlatform of [
      undefined,
      Platform.NEXT_API,
      Platform.NEXT_PAGE,
      Platform.FRAME,
    ]) {
      const info = LeadTrackingRepository.extractClientInfo(
        request,
        webPlatform,
      );
      expect(info.acceptLanguage).toBe("hi");
      expect(info.acceptLanguages).toBe("hi-IN,en-US,fr-FR");
      expect(Object.keys(info).toSorted()).toEqual([
        "acceptLanguage",
        "acceptLanguages",
        "ipAddress",
        "referer",
        "timestamp",
        "userAgent",
      ]);
    }

    for (const nonWebPlatform of [
      Platform.CLI,
      Platform.CLI_PACKAGE,
      Platform.MCP,
      Platform.AI,
      Platform.CRON,
    ]) {
      const info = LeadTrackingRepository.extractClientInfo(
        request,
        nonWebPlatform,
      );
      expect(info.acceptLanguage).toBeNull();
      expect(info.acceptLanguages).toBeNull();
    }

    const noRequest = LeadTrackingRepository.extractClientInfo(undefined);
    expect(noRequest.acceptLanguage).toBeNull();
    expect(noRequest.acceptLanguages).toBeNull();
  });

  test("stores Accept-Language on anonymous web lead creation independent of URL locale and keeps it out of engagement metadata", async () => {
    const { LeadTrackingRepository } = await import("./repository");
    const { db } = await import("next-vibe/database");

    const clientInfo = LeadTrackingRepository.extractClientInfo(
      makeWebRequest({
        "accept-language": "hi-IN,hi;q=0.9,en-US;q=0.8,en;q=0.7",
        "user-agent": "Mozilla/5.0 Chrome/142.0 Safari/537.36",
        "x-forwarded-for": "198.51.100.20",
      }),
      Platform.NEXT_API,
    );

    const result =
      await LeadTrackingRepository.handleEngagementWithRelationship(
        {
          engagementType: EngagementTypes.WEBSITE_VISIT,
        },
        clientInfo,
        "en-US",
        { isPublic: true, leadId: "", roles: [] },
        logger,
      );

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }

    const [created] = await db
      .select({
        language: leads.language,
        acceptLanguage: leads.acceptLanguage,
        acceptLanguages: leads.acceptLanguages,
      })
      .from(leads)
      .where(eq(leads.id, result.data.responseLeadId));

    expect(created).toEqual({
      language: "en",
      acceptLanguage: "hi",
      acceptLanguages: "hi-IN,hi,en-US",
    });

    const [engagement] = await db
      .select({ metadata: leadEngagements.metadata })
      .from(leadEngagements)
      .where(eq(leadEngagements.id, result.data.id));
    expect(engagement?.metadata).not.toHaveProperty("acceptLanguage");
    expect(engagement?.metadata).not.toHaveProperty("acceptLanguages");
  });

  test("backfills null Accept-Language on first web visit, never overwrites existing values, and skips non-web / admin-other-lead requests", async () => {
    const { LeadTrackingRepository } = await import("./repository");
    const { db } = await import("next-vibe/database");

    const nullLeadId = leadUuid(1);
    const partialLeadId = leadUuid(2);
    const cliLeadId = leadUuid(3);
    const adminTargetLeadId = leadUuid(4);

    await pg.exec(`
      INSERT INTO leads (id, country, language, accept_language, accept_languages, status, source) VALUES
        ('${nullLeadId}', 'US', 'en', NULL, NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}'),
        ('${partialLeadId}', 'US', 'en', 'hi', NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}'),
        ('${cliLeadId}', 'US', 'en', NULL, NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}'),
        ('${adminTargetLeadId}', 'US', 'en', NULL, NULL, '${LeadStatus.WEBSITE_USER}', '${LeadSource.WEBSITE}');
    `);

    // 1. First web visit fills both columns when null
    const firstWeb = LeadTrackingRepository.extractClientInfo(
      makeWebRequest({
        "accept-language": "hi-IN,hi;q=0.9,en-IN;q=0.8",
        "user-agent": "Mozilla/5.0 Chrome/142.0",
        "x-forwarded-for": "198.51.100.31",
      }),
      Platform.NEXT_API,
    );
    await LeadTrackingRepository.handleEngagementWithRelationship(
      { leadId: nullLeadId, engagementType: EngagementTypes.WEBSITE_VISIT },
      firstWeb,
      "en-US",
      { isPublic: true, leadId: nullLeadId, roles: [] },
      logger,
    );

    // 2. Second web visit with a different language does NOT overwrite first touch
    const secondWeb = LeadTrackingRepository.extractClientInfo(
      makeWebRequest({
        "accept-language": "de-DE,de;q=0.9",
        "user-agent": "Mozilla/5.0 Chrome/142.0",
        "x-forwarded-for": "198.51.100.31",
      }),
      Platform.NEXT_API,
    );
    await LeadTrackingRepository.handleEngagementWithRelationship(
      { leadId: nullLeadId, engagementType: EngagementTypes.WEBSITE_VISIT },
      secondWeb,
      "de-DE",
      { isPublic: true, leadId: nullLeadId, roles: [] },
      logger,
    );

    const [afterNullLead] = await db
      .select({
        acceptLanguage: leads.acceptLanguage,
        acceptLanguages: leads.acceptLanguages,
      })
      .from(leads)
      .where(eq(leads.id, nullLeadId));
    expect(afterNullLead).toEqual({
      acceptLanguage: "hi",
      acceptLanguages: "hi-IN,hi,en-IN",
    });

    // 3. Lead with existing accept_language keeps it while backfilling accept_languages
    await LeadTrackingRepository.handleEngagementWithRelationship(
      { leadId: partialLeadId, engagementType: EngagementTypes.WEBSITE_VISIT },
      secondWeb,
      "en-US",
      { isPublic: true, leadId: partialLeadId, roles: [] },
      logger,
    );
    const [afterPartialLead] = await db
      .select({
        acceptLanguage: leads.acceptLanguage,
        acceptLanguages: leads.acceptLanguages,
      })
      .from(leads)
      .where(eq(leads.id, partialLeadId));
    expect(afterPartialLead).toEqual({
      acceptLanguage: "hi",
      acceptLanguages: "de-DE,de",
    });

    // 4. Non-web (CLI) request never fills Accept-Language
    const cliInfo = LeadTrackingRepository.extractClientInfo(
      makeWebRequest({ "accept-language": "fr-FR,fr;q=0.9" }),
      Platform.CLI,
    );
    await LeadTrackingRepository.handleEngagementWithRelationship(
      { leadId: cliLeadId, engagementType: EngagementTypes.WEBSITE_VISIT },
      cliInfo,
      "en-US",
      { isPublic: true, leadId: cliLeadId, roles: [] },
      logger,
    );
    const [afterCliLead] = await db
      .select({
        acceptLanguage: leads.acceptLanguage,
        acceptLanguages: leads.acceptLanguages,
      })
      .from(leads)
      .where(eq(leads.id, cliLeadId));
    expect(afterCliLead).toEqual({
      acceptLanguage: null,
      acceptLanguages: null,
    });

    // 5. Admin posting for another lead must not stamp the admin's Accept-Language
    await LeadTrackingRepository.handleEngagementWithRelationship(
      {
        leadId: adminTargetLeadId,
        engagementType: EngagementTypes.WEBSITE_VISIT,
      },
      firstWeb,
      "en-US",
      {
        isPublic: false,
        id: leadUuid(999),
        leadId: leadUuid(998),
        roles: [UserPermissionRole.ADMIN],
      },
      logger,
    );
    const [afterAdminTarget] = await db
      .select({
        acceptLanguage: leads.acceptLanguage,
        acceptLanguages: leads.acceptLanguages,
      })
      .from(leads)
      .where(eq(leads.id, adminTargetLeadId));
    expect(afterAdminTarget).toEqual({
      acceptLanguage: null,
      acceptLanguages: null,
    });
  });
});
