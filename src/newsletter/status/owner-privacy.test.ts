import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "next-vibe/agent/chat/testing/e2e-seed";

import { scopedTranslation as exportTranslation } from "../../user/private/me/export/i18n";
import { ExportMyDataRepository } from "../../user/private/me/export/repository";
import { newsletterSubscriptions } from "../db";
import { NewsletterSubscriptionStatus } from "../enum";
import { NewsletterStatusRepository } from "./repository";

it("returns a subscriber's address to that subscriber only, not to everyone on the same browser", async () => {
  const stamp = crypto.randomUUID();
  const accounts: E2EAccount[] = [];
  const email = `newsletter-status-${stamp}@example.invalid`;
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    const owner = await createE2EUser(email);
    accounts.push(owner);
    const other = await createE2EUser(
      `newsletter-status-other-${stamp}@example.invalid`,
    );
    accounts.push(other);
    await db.insert(newsletterSubscriptions).values({
      email,
      status: NewsletterSubscriptionStatus.SUBSCRIBED,
      marketingConsent: true,
      leadId: owner.user.leadId,
      userId: owner.user.id,
    });
    await db
      .update(leads)
      .set({ email, convertedUserId: owner.user.id })
      .where(eq(leads.id, owner.user.leadId));
    await db.insert(userLeadLinks).values({
      userId: other.user.id,
      leadId: owner.user.leadId,
      linkReason: "signup",
    });

    const own = await NewsletterStatusRepository.getOwnStatus(
      owner.user,
      logger,
    );
    expect(own).toMatchObject({ subscribed: true, subscriptionEmail: email });

    const guest: JwtPayloadType = {
      isPublic: true,
      leadId: owner.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const asGuest = await NewsletterStatusRepository.getOwnStatus(
      guest,
      logger,
    );
    expect(asGuest.subscribed).toBe(true);
    expect(JSON.stringify(asGuest)).not.toContain(email);

    const linked = await NewsletterStatusRepository.getOwnStatus(
      other.user,
      logger,
    );
    expect(JSON.stringify(linked)).not.toContain(email);

    const { t } = exportTranslation.scopedT(defaultLocale);
    const exported = await ExportMyDataRepository.exportMyData(
      other.user,
      logger,
      t,
    );
    expect(exported.success).toBe(true);
    expect(JSON.stringify(exported)).not.toContain(email);
  } finally {
    await db
      .delete(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.email, email));
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
