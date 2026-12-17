import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ChatMessageRole } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../testing/e2e-seed";
import reportEndpoint from "../threads/[threadId]/report/definition";
import { THREAD_REPORT_MAX_PER_LEAD } from "./constants";
import moderation from "./definition";
import { PublicBanReason } from "./public-ban/enum";
import { buildSevereReportEmail } from "./report-alert";

const report = (
  who: E2EAccount,
  target: string,
  messageId: string,
  reason: (typeof reportEndpoint.POST.types.RequestOutput)["reason"],
): ReturnType<typeof sendTestRequest<typeof reportEndpoint.POST>> =>
  sendTestRequest({
    endpoint: reportEndpoint.POST,
    urlPathParams: { threadId: target },
    data: { messageId, reason, note: "Moderation test" },
    user: who.user,
    toolExecutionContext: undefined,
  });

it("reports individual user and assistant messages once and counts distinct people for auto-hide", async () => {
  const stamp = crypto.randomUUID();
  const accounts: E2EAccount[] = [];

  async function account(label: string): Promise<E2EAccount> {
    const next = await createE2EUser(
      `report-${label}-${stamp}@example.invalid`,
    );
    accounts.push(next);
    await seedPublicChatConsent(next);
    return next;
  }

  try {
    const author = await account("author");
    const reporter = await account("reporter");
    const secondReporter = await account("second");
    const moderator = await account("moderator");
    const admin = await promotePublicChatTestAdmin(moderator);

    const rootFolderId = DefaultFolderId.PUBLIC;
    const threadId = await seedThread(author, {
      rootFolderId,
      title: stamp,
      published: true,
    });
    const opener = await seedMessage(author, threadId, "Public user message");
    const assistant = await seedMessage(
      author,
      threadId,
      "Public assistant message",
      { role: ChatMessageRole.ASSISTANT },
    );
    const sharedThread = await seedThread(author, {
      rootFolderId: DefaultFolderId.SHARED,
      title: stamp,
    });
    const sharedMessage = await seedMessage(
      author,
      sharedThread,
      "Shared assistant message",
      { role: ChatMessageRole.ASSISTANT },
    );

    expect(
      await report(reporter, threadId, sharedMessage, PublicBanReason.SPAM),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    const first = await Promise.all([
      report(reporter, threadId, opener, PublicBanReason.CSAM),
      report(reporter, threadId, opener, PublicBanReason.SPAM),
    ]);
    expect(first.filter(({ success }) => success)).toHaveLength(1);
    expect(first).toContainEqual(
      expect.objectContaining({
        success: false,
        errorType: ErrorResponseTypes.CONFLICT,
      }),
    );
    expect(
      await report(reporter, threadId, assistant, PublicBanReason.CSAM),
    ).toMatchObject({
      success: true,
      data: { reportCount: 2, hidden: false },
    });
    expect(
      await report(
        author,
        sharedThread,
        sharedMessage,
        PublicBanReason.HARASSMENT,
      ),
    ).toMatchObject({
      success: true,
      data: { reportCount: 1, hidden: false },
    });

    const minimumSevere = await report(
      secondReporter,
      threadId,
      assistant,
      PublicBanReason.CSAM,
    );
    expect(minimumSevere).toMatchObject({
      success: true,
      data: { reportCount: 3, hidden: true },
    });

    const queue = await sendTestRequest({
      endpoint: moderation.GET,
      data: { minReports: 1, limit: 100 },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(queue.success).toBe(true);
    if (queue.success) {
      const row = queue.data.threads.find(({ id }) => id === threadId);
      expect(row?.reasons).toContain(PublicBanReason.CSAM);
      expect(row?.reportedMessageIds).toContain(opener);
      expect(row?.reportedMessageIds).toContain(assistant);
      expect(row?.reportCount).toBe(3);
    }

    const remaining = await seedThread(author, {
      rootFolderId,
      title: stamp,
      published: true,
    });
    for (let i = 2; i < THREAD_REPORT_MAX_PER_LEAD; i++) {
      const messageId = await seedMessage(
        author,
        remaining,
        "Rate limit fixture",
      );
      expect(
        (await report(reporter, remaining, messageId, PublicBanReason.SPAM))
          .success,
      ).toBe(true);
    }
    const limited = await seedMessage(author, remaining, "Rate limit exceeded");
    expect(
      await report(reporter, remaining, limited, PublicBanReason.SPAM),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
    });
  } finally {
    for (const actor of accounts.toReversed()) {
      await deleteE2EUser(actor);
    }
  }
}, 60_000);

it("builds a report notification with a moderation link and no message payload", () => {
  const reportId = crypto.randomUUID();
  const threadId = crypto.randomUUID();
  const messageId = crypto.randomUUID();
  const alert = buildSevereReportEmail(
    {
      reportId,
      threadId,
      messageId,
      rootFolderId: DefaultFolderId.PUBLIC,
    },
    "https://example.invalid",
  );
  expect(alert.toEmail).toBe("thea@unbottled.ai");
  expect(alert.singleAttempt?.fromEmail).toBe("hi@unbottled.ai");
  expect(alert.text).toContain(reportId);
  expect(alert.text).toContain(
    `/threads/public/${threadId}?message=${messageId}`,
  );
  expect(alert.html).toContain("possible child sexual abuse material");
});
