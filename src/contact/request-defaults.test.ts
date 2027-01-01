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
import { ContactPriority, ContactSubject } from "./enum";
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

it("reads subject and priority a model wrote into the message", async () => {
  const ai = { user: guest, platform: Platform.AI };
  const text = "Title: Chat title is stale\n\nPriority: the title comes first.";
  const headed = `Subject: subject.bugReport\nPriority: priority.urgent\n\n${text}`;
  const filed = {
    subject: ContactSubject.BUG_REPORT,
    priority: ContactPriority.URGENT,
    message: text,
  };
  for (const subject of [undefined, ContactSubject.HELP_SUPPORT, "bug report"]) {
    expect(
      await ContactRepository.getRequestDefaults(ai, {
        subject,
        message: headed,
      }),
    ).toEqual(filed);
  }
  expect(
    await ContactRepository.getRequestDefaults(ai, {
      message: `**Subject:** Bug Report\n**Priority:** Urgent\n${text}`,
    }),
  ).toEqual(filed);
  // A chosen field wins, a line that names no option is text, and the text
  // of a person is never rewritten.
  for (const [platform, data] of [
    [Platform.AI, { subject: ContactSubject.FEEDBACK, message: headed }],
    [Platform.AI, { message: `Subject: Export broken\n\n${text}` }],
    [Platform.NEXT_PAGE, { message: headed }],
  ] as const) {
    expect(
      await ContactRepository.getRequestDefaults({ user: guest, platform }, data),
    ).toEqual({});
  }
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
