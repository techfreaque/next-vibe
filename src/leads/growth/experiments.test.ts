import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { chiSquareSrmPValue } from "@/leads/analytics/experiments/stats";

import {
  GUEST_CREDIT_WALL_EXPERIMENT,
  LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
} from "./experiment-config";
import {
  assignExperimentVariant,
  experimentHashBucket,
  resolveExperimentForContext,
  resolveServerExperiment,
  SERVER_EXPERIMENT_ASSIGNMENT_SOURCE,
} from "./experiments";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const makeUuid = (n: number): string =>
  `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;

describe("cookieless server-side experiment hashing", () => {
  it("is deterministic and case-insensitive for a given (experiment, leadId)", () => {
    const id = "A1B2C3D4-E5F6-4789-ABCD-0123456789EF";
    const lower = assignExperimentVariant(
      LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
      id.toLowerCase(),
    );
    const upper = assignExperimentVariant(LOW_CREDIT_PACK_NUDGE_EXPERIMENT, id);
    expect(lower).toBe(upper);
    expect(experimentHashBucket(LOW_CREDIT_PACK_NUDGE_EXPERIMENT, id)).toBe(
      experimentHashBucket(LOW_CREDIT_PACK_NUDGE_EXPERIMENT, id.toLowerCase()),
    );
  });

  it("splits 10,000 leads ~50/50 and keeps experiments orthogonal", () => {
    let packControl = 0;
    let packTreatment = 0;
    let wallControl = 0;
    let wallTreatment = 0;
    let bothTreatment = 0;

    for (let i = 1; i <= 10_000; i++) {
      const id = makeUuid(i);
      const packArm = assignExperimentVariant(
        LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        id,
      );
      const wallArm = assignExperimentVariant(GUEST_CREDIT_WALL_EXPERIMENT, id);
      if (packArm === "treatment") {
        packTreatment++;
      } else {
        packControl++;
      }
      if (wallArm === "treatment") {
        wallTreatment++;
      } else {
        wallControl++;
      }
      if (packArm === "treatment" && wallArm === "treatment") {
        bothTreatment++;
      }
    }

    expect(chiSquareSrmPValue(packControl, packTreatment)).toBeGreaterThan(
      0.05,
    );
    expect(chiSquareSrmPValue(wallControl, wallTreatment)).toBeGreaterThan(
      0.05,
    );
    // Independent 50/50 splits land ~25% in (treatment, treatment)
    expect(bothTreatment).toBeGreaterThan(2_300);
    expect(bothTreatment).toBeLessThan(2_700);
  });

  it("respects 0% and 100% allocation edge weights", () => {
    const id = makeUuid(42);
    expect(
      assignExperimentVariant(LOW_CREDIT_PACK_NUDGE_EXPERIMENT, id, 0),
    ).toBe("control");
    expect(
      assignExperimentVariant(LOW_CREDIT_PACK_NUDGE_EXPERIMENT, id, 10_000),
    ).toBe("treatment");
  });
});

describe("resolveServerExperiment", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  // Pick one lead that hashes to treatment and one that hashes to control
  let treatmentLeadId = "";
  let controlLeadId = "";
  const optedOutLeadId = makeUuid(9001);
  const botLeadId = makeUuid(9002);
  const missingLeadId = makeUuid(9999);

  beforeAll(async () => {
    for (let i = 1; i <= 200; i++) {
      const candidate = makeUuid(i);
      const arm = assignExperimentVariant(
        LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        candidate,
      );
      if (arm === "treatment" && !treatmentLeadId) {
        treatmentLeadId = candidate;
      } else if (arm === "control" && !controlLeadId) {
        controlLeadId = candidate;
      }
      if (treatmentLeadId && controlLeadId) {
        break;
      }
    }

    await pg.exec(`
      CREATE TABLE leads (
        id uuid PRIMARY KEY,
        is_bot boolean NOT NULL DEFAULT false,
        metadata jsonb NOT NULL DEFAULT '{}'::jsonb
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
    `);

    await pg.exec(`
      INSERT INTO leads (id, is_bot, metadata) VALUES
        ('${treatmentLeadId}', false, '{}'::jsonb),
        ('${controlLeadId}', false, '{}'::jsonb),
        ('${optedOutLeadId}', false, '{"visitMeasurementOptOut":true}'::jsonb),
        ('${botLeadId}', true, '{}'::jsonb);
    `);
  });

  afterAll(async () => {
    await pg.close();
  });

  it("assigns deterministically, logs server-side once, and deduplicates repeats", async () => {
    const first = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: treatmentLeadId,
        locale: "en-US",
        surface: "billing_overview",
        context: { balance: 40, threshold: 160, plan: "starter" },
      },
      logger,
    );

    expect(first).toEqual({
      variant: "treatment",
      enrolled: true,
      exposureRecorded: true,
      reason: "assigned",
    });

    const second = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: treatmentLeadId,
        locale: "en-US",
        surface: "billing_buy",
      },
      logger,
    );

    expect(second).toEqual({
      variant: "treatment",
      enrolled: true,
      exposureRecorded: false,
      reason: "existing",
    });

    const rows = await pg.query<{
      engagement_type: string;
      metadata: Record<string, string | number | boolean>;
    }>(
      `SELECT engagement_type, metadata FROM lead_engagements WHERE lead_id = '${treatmentLeadId}'`,
    );
    expect(rows.rows).toHaveLength(1);
    expect(rows.rows[0]?.engagement_type).toBe(
      EngagementTypes.LEAD_ATTRIBUTION,
    );
    expect(rows.rows[0]?.metadata).toEqual({
      abTestVariant: "treatment",
      custom_experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
      custom_event: "exposure",
      custom_assignment: SERVER_EXPERIMENT_ASSIGNMENT_SOURCE,
      custom_surface: "billing_overview",
      custom_locale: "en-US",
      custom_balance: 40,
      custom_threshold: 160,
      custom_plan: "starter",
    });

    const controlRes = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: controlLeadId,
        locale: "de-DE",
        surface: "billing_overview",
      },
      logger,
    );
    expect(controlRes).toEqual({
      variant: "control",
      enrolled: true,
      exposureRecorded: true,
      reason: "assigned",
    });
  });

  it("honors GDPR Art. 21 visitMeasurementOptOut, bots, admins, inactive pilots, and missing leads", async () => {
    const optedOut = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: optedOutLeadId,
        surface: "billing_overview",
      },
      logger,
    );
    expect(optedOut).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "opted_out",
    });

    const bot = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: botLeadId,
        surface: "billing_overview",
      },
      logger,
    );
    expect(bot).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "bot",
    });

    const admin = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: treatmentLeadId,
        isAdmin: true,
        surface: "billing_overview",
      },
      logger,
    );
    expect(admin).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "internal",
    });

    const pendingApproval = await resolveServerExperiment(
      {
        experiment: GUEST_CREDIT_WALL_EXPERIMENT,
        leadId: treatmentLeadId,
        surface: "chat_wall",
      },
      logger,
    );
    expect(pendingApproval).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "inactive",
    });

    const ended = await resolveServerExperiment(
      {
        experiment: "model-starter-v1",
        leadId: treatmentLeadId,
        surface: "model_detail",
      },
      logger,
    );
    expect(ended.reason).toBe("inactive");

    const noLead = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: "not-a-uuid",
        surface: "billing_overview",
      },
      logger,
    );
    expect(noLead.reason).toBe("no_lead");

    const missing = await resolveServerExperiment(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        leadId: missingLeadId,
        surface: "billing_overview",
      },
      logger,
    );
    expect(missing.reason).toBe("lead_not_found");

    // Verify none of the blocked/inactive cases wrote any engagement rows
    const blockedRows = await pg.query<{ count: string }>(
      `SELECT count(*)::text AS count FROM lead_engagements WHERE lead_id IN ('${optedOutLeadId}', '${botLeadId}', '${missingLeadId}')`,
    );
    expect(Number(blockedRows.rows[0]?.count)).toBe(0);
  });

  it("resolveExperimentForContext works from route handlers (request cookie) and server components (user payload)", async () => {
    // Pick a fresh lead that hashes to treatment so we can assert a fresh exposure row
    let routeLeadId = "";
    let rscLeadId = "";
    for (let i = 201; i <= 400; i++) {
      const candidate = makeUuid(i);
      const arm = assignExperimentVariant(
        LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        candidate,
      );
      if (arm === "treatment" && !routeLeadId) {
        routeLeadId = candidate;
      } else if (arm === "control" && !rscLeadId) {
        rscLeadId = candidate;
      }
      if (routeLeadId && rscLeadId) {
        break;
      }
    }
    await pg.exec(`
      INSERT INTO leads (id, is_bot, metadata) VALUES
        ('${routeLeadId}', false, '{}'::jsonb),
        ('${rscLeadId}', false, '{}'::jsonb);
    `);

    // 1. Route handler path: extracts leadId from existing LEAD_ID_COOKIE_NAME on NextRequest
    const request = new NextRequest("https://unbottled.ai/api/en-US/credits", {
      headers: {
        cookie: `${LEAD_ID_COOKIE_NAME}=${routeLeadId}`,
        "user-agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/133.0.0.0",
      },
    });
    const fromRoute = await resolveExperimentForContext(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        request,
        locale: "en-US",
        surface: "api_credits",
      },
      logger,
    );
    expect(fromRoute).toEqual({
      variant: "treatment",
      enrolled: true,
      exposureRecorded: true,
      reason: "assigned",
    });

    // Bot UA on route request is rejected before hitting DB
    const botRequest = new NextRequest(
      "https://unbottled.ai/api/en-US/credits",
      {
        headers: {
          cookie: `${LEAD_ID_COOKIE_NAME}=${rscLeadId}`,
          "user-agent": "curl/8.5.0",
        },
      },
    );
    const fromBot = await resolveExperimentForContext(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        request: botRequest,
        surface: "api_credits",
      },
      logger,
    );
    expect(fromBot).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "bot",
    });

    // 2. Server component / loader path: reads leadId + admin role from JwtPayloadType
    const viewer: JwtPayloadType = {
      id: makeUuid(7001),
      leadId: rscLeadId,
      isPublic: false,
      roles: [UserRole.CUSTOMER],
    };
    const fromRsc = await resolveExperimentForContext(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        user: viewer,
        locale: "en-US",
        surface: "billing_overview",
      },
      logger,
    );
    expect(fromRsc).toEqual({
      variant: "control",
      enrolled: true,
      exposureRecorded: true,
      reason: "assigned",
    });

    const adminViewer: JwtPayloadType = {
      id: makeUuid(7002),
      leadId: routeLeadId,
      isPublic: false,
      roles: [UserRole.ADMIN],
    };
    const fromAdmin = await resolveExperimentForContext(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        user: adminViewer,
        surface: "billing_overview",
      },
      logger,
    );
    expect(fromAdmin).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "internal",
    });

    // No cookie / outside request scope -> safe fallback to control
    const noContext = await resolveExperimentForContext(
      {
        experiment: LOW_CREDIT_PACK_NUDGE_EXPERIMENT,
        surface: "billing_overview",
      },
      logger,
    );
    expect(noContext).toEqual({
      variant: "control",
      enrolled: false,
      exposureRecorded: false,
      reason: "no_lead",
    });
  });
});
