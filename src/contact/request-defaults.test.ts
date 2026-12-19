/**
 * contact-form fills what a model left out (prod 2026-12-19 d29ab9d4): a
 * signed-in sender's name from the account, and a subject written as text
 * becomes a category, keeping the text in the message.
 *
 * Real DB; the account created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Platform } from "next-vibe/platforms/platforms";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
} from "../vibe/agent/chat/testing/e2e-seed";
import { ContactSubject } from "./enum";
import { ContactRepository } from "./repository";

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [],
};

it("maps a model's subject text to a category without losing it", async () => {
  const ai = { user: guest, platform: Platform.AI };
  expect(
    await ContactRepository.getRequestDefaults(ai, {
      subject: "bug report",
      message: "The export button does nothing.",
    }),
  ).toEqual({ subject: ContactSubject.BUG_REPORT });
  expect(
    await ContactRepository.getRequestDefaults(ai, {
      subject: "Export broken",
      message: "The export button does nothing.",
    }),
  ).toEqual({
    subject: ContactSubject.HELP_SUPPORT,
    message: "Export broken\n\nThe export button does nothing.",
  });
  expect(
    await ContactRepository.getRequestDefaults(ai, {
      subject: ContactSubject.FEEDBACK,
    }),
  ).toEqual({});
  // Guests type their own name; the web form is never rewritten.
  expect(
    await ContactRepository.getRequestDefaults(
      { user: guest, platform: Platform.NEXT_PAGE },
      { subject: "Export broken" },
    ),
  ).toEqual({});
});

it("fills a signed-in sender's missing name from the account", async () => {
  let account: E2EAccount | undefined;
  try {
    account = await createE2EUser(
      `contact-defaults-${crypto.randomUUID()}@example.invalid`,
    );
    const ctx = { user: account.user, platform: Platform.AI };
    const filled = await ContactRepository.getRequestDefaults(ctx, {
      message: "The export button does nothing.",
    });
    expect(typeof filled.name).toBe("string");
    expect((filled.name ?? "").length).toBeGreaterThanOrEqual(2);
    expect(
      await ContactRepository.getRequestDefaults(ctx, { name: "Sam" }),
    ).toEqual({});
  } finally {
    if (account) {
      await deleteE2EUser(account);
    }
  }
});
