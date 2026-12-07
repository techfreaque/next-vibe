import { describe, expect, it } from "bun:test";

import { leadsCampaignsEnvSchema } from "@/leads/campaigns/env";

import { messengerEnvSchema } from "./env";

/**
 * Prod EkQBxvwBQIAcmtSZ: an unset IMAP_SECURE parsed to `false`, so the seed's
 * `IMAP_SECURE ?? IMAP_SEED_SECURE ?? true` stored plain IMAP on port 993 and
 * every Sent append timed out while authenticating.
 */
describe("IMAP secure env flags", () => {
  it("keeps an unset flag undefined so callers fall back to TLS", () => {
    expect(messengerEnvSchema.parse({}).IMAP_SECURE).toBeUndefined();
    expect(
      leadsCampaignsEnvSchema.parse({}).LEADS_IMAP_SECURE,
    ).toBeUndefined();
  });

  it("parses explicit values", () => {
    expect(messengerEnvSchema.parse({ IMAP_SECURE: "true" }).IMAP_SECURE).toBe(
      true,
    );
    expect(
      messengerEnvSchema.parse({ IMAP_SECURE: "false" }).IMAP_SECURE,
    ).toBe(false);
    expect(
      leadsCampaignsEnvSchema.parse({ LEADS_IMAP_SECURE: "true" })
        .LEADS_IMAP_SECURE,
    ).toBe(true);
  });
});
