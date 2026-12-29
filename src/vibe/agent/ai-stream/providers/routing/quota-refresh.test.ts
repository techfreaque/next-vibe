import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ApiProvider } from "../../../models/models";
import {
  clearQuotaReadings,
  isQuotaRouteOpen,
  loadQuotaRouteStatuses,
  QUOTA_READING_MAX_AGE_MS,
  QUOTA_REFRESH_MS,
  recordQuotaReading,
} from "./quota-routes";

void mock.module("../../../env", () => ({
  agentEnv: { GAB_AI_API_KEY: "gab-quota-fixture" },
}));

const gab = { apiProvider: ApiProvider.GAB_AI };

afterEach(clearQuotaReadings);

it("shares a failed quota refresh across chat and status readers and honors Retry-After", async () => {
  const now = Date.now();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => {});
  const transport = spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(
      new Response("<!DOCTYPE html><title>Gateway time-out</title>", {
        status: 504,
        headers: {
          "cf-ray": "fixture-ray",
          "x-request-id": "fixture-request",
          "retry-after": "300",
        },
      }),
    )
    .mockResolvedValueOnce(
      Response.json({
        monthly_allotment: { total: 2000, used: 100 },
        total_available: 1950,
      }),
    );

  try {
    recordQuotaReading(gab.apiProvider, 2000, now - QUOTA_READING_MAX_AGE_MS);
    expect(isQuotaRouteOpen(gab, logger, now)).toBe(false);
    const [status] = await loadQuotaRouteStatuses(logger, now);
    expect(status?.open).toBe(false);
    expect(transport).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith(
      "[Quota routes] Gab credits request failed",
      expect.objectContaining({
        status: 504,
        body: expect.stringContaining("Gateway time-out"),
        upstreamResponseKind: "edge-html",
        cfRay: "fixture-ray",
        providerRequestId: "fixture-request",
        retryAfter: "300",
      }),
    );
    const loggedMeta = warn.mock.calls[0]?.[1];
    expect(JSON.stringify(loggedMeta)).not.toContain(
      "Cloudflare block/challenge",
    );

    await loadQuotaRouteStatuses(logger, now + QUOTA_REFRESH_MS);
    expect(transport).toHaveBeenCalledTimes(1);

    const refreshed = await loadQuotaRouteStatuses(logger, now + 301_000);
    expect(transport).toHaveBeenCalledTimes(2);
    expect(refreshed[0]?.remainingCredits).toBe(1900);
  } finally {
    warn.mockRestore();
    transport.mockRestore();
  }
});

it("keeps the normal quota refresh cadence after a failure without Retry-After", async () => {
  const now = Date.now();
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => {});
  const transport = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 504 }),
  );
  try {
    await loadQuotaRouteStatuses(logger, now);
    await loadQuotaRouteStatuses(logger, now + QUOTA_REFRESH_MS - 1);
    expect(transport).toHaveBeenCalledTimes(1);
    await loadQuotaRouteStatuses(logger, now + QUOTA_REFRESH_MS);
    expect(transport).toHaveBeenCalledTimes(2);
  } finally {
    warn.mockRestore();
    transport.mockRestore();
  }
});
