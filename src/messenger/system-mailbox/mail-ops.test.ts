import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { simpleParser } from "mailparser";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { afterEach, describe, expect, it } from "vitest";

import { isMailSinkActive, MAIL_SINK_DIR } from "../providers/email/mail-sink";
import { scopedTranslation } from "./i18n";
import type { InboxMessageFull } from "./imap-ops";
import {
  buildReplyHeaders,
  isDoNotContact,
  renderMailContent,
} from "./mail-content";
import {
  defaultSystemMailboxDeps,
  SystemMailboxRepository,
} from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const now = new Date("2026-12-02T12:00:00Z");
const address = "ops@example.com";
const parent: InboxMessageFull = {
  uid: 42,
  uidValidity: 78,
  messageId: "<parent@example.net>",
  references: ["<root@example.net>", "<root@example.net>"],
  replyAddress: "reply@example.net",
  to: address,
  from: "Sender <other@example.net>",
  subject: "Re: Article",
  date: now.toISOString(),
  snippet: "Original text",
  unread: true,
  bodyText: "Original text",
};

function useLocalTestMailbox(): void {
  SystemMailboxRepository.deps = {
    ...defaultSystemMailboxDeps,
    env: () => ({
      THEA_MAIL_ADDRESS: address,
      THEA_MAIL_HOST: "smtp.invalid",
      THEA_MAIL_PASSWORD: "test-placeholder",
      THEA_MAIL_REPORT_TO: "report@example.org",
    }),
    loadRow: () => Promise.resolve(null),
    countSentSince: () => Promise.resolve(0),
    recordSent: () => Promise.resolve(),
    readMessage: (_config, uid) =>
      Promise.resolve(uid === parent.uid ? parent : null),
    loadSuppressionList: () => Promise.resolve("# policy\nblocked.example\n"),
    hasOutreachOptOut: () => Promise.resolve(false),
    // A production-mode delivery route must still use the Thea transport here.
    isProduction: () => true,
    now: () => now,
  };
}

async function parseSinkedMessage(
  id: string,
): Promise<Awaited<ReturnType<typeof simpleParser>> | undefined> {
  const files = await readdir(MAIL_SINK_DIR);
  for (const name of files.filter((file) =>
    /-(report@example\.org|reply@example\.net)-.+\.eml$/.test(file),
  )) {
    const raw = await readFile(join(MAIL_SINK_DIR, name));
    if (raw.includes(Buffer.from(id))) {
      return await simpleParser(raw);
    }
  }
  return undefined;
}

afterEach(() => {
  SystemMailboxRepository.deps = defaultSystemMailboxDeps;
});

describe("Thea mail content", () => {
  it("blocks exact addresses and domain descendants using legacy list syntax", () => {
    const rules =
      "\uFEFF# comment\r\n\n Person@example.com\tasked to opt out\n Example.NET \tgroup\n";
    expect(isDoNotContact("person@EXAMPLE.COM", rules)).toBe(true);
    expect(isDoNotContact("other@example.com", rules)).toBe(false);
    expect(isDoNotContact("hi@example.net", rules)).toBe(true);
    expect(isDoNotContact("hi@a.example.net", rules)).toBe(true);
    expect(isDoNotContact("hi@notexample.net", rules)).toBe(false);
  });

  it("renders a clean HTML alternative, tags only eligible links and preserves the plain copy", () => {
    const body = [
      "## Status",
      "| Month | Total |\n| --- | --- |\n| November | 10 |",
      "[Open](https://unbottled.ai/docs?a=1#where) and https://www.unbottled.ai/go",
      "https://unbottled.ai/prev?UTM_SOURCE=manual and https://unbottled.ai.evil/go",
      "https://unbottled.ai@evil.example/path and https://unbottled.ai/unsubscribe",
      "Contact preferences https://unbottled.ai/contact",
      "Thea",
      "<script>alert(1)</script>\n\n[unsafe](javascript:alert%281%29)",
      "Use `<p>&` and **bold**text.",
    ].join("\n\n");
    const result = renderMailContent(
      { body, tagLinks: true, utmCampaign: "December Batch" },
      "hi@example.net",
      "reply",
      now,
    );
    expect(result.html).toContain("<h2>Status</h2>");
    expect(result.html).toContain("<table>");
    expect(result.html).toContain("a=1&amp;utm_source=outreach");
    expect(result.html).toContain(">unbottled.ai/go</a>");
    expect(result.html).not.toContain("<script>");
    expect(result.html).not.toContain('href="javascript:');
    expect(result.html).toContain("<code>&lt;p&gt;&amp;</code>");
    expect(result.html).toContain("<strong>bold</strong>text");
    expect(result.text).toContain(
      "utm_campaign=december-batch&utm_content=example.net#where)",
    );
    expect(result.text).toContain(
      "https://unbottled.ai/prev?UTM_SOURCE=manual",
    );
    expect(result.text).toContain("https://unbottled.ai.evil/go");
    expect(result.text).toContain("https://unbottled.ai@evil.example/path");
    expect(result.text.match(/utm_source=outreach/g)).toHaveLength(2);
    expect(
      renderMailContent(
        { body, tagLinks: false },
        "hi@example.net",
        "reply",
        now,
      ).text,
    ).toBe(body);
  });

  it("deduplicates thread ancestors and rejects malformed parent headers", () => {
    expect(
      buildReplyHeaders(parent.messageId, [
        ...parent.references,
        "garbage",
        parent.messageId,
      ]),
    ).toEqual({
      messageId: parent.messageId,
      references: ["<root@example.net>", parent.messageId],
    });
    expect(
      buildReplyHeaders("<malformed>\nBcc: other@example.net", []),
    ).toBeUndefined();
  });
});

describe("Thea mail operations", () => {
  it("sinks Markdown mail to the configured default recipient", async () => {
    useLocalTestMailbox();
    expect(isMailSinkActive()).toBe(true);
    const result = await SystemMailboxRepository.sendMarkdown(
      {
        subject: "Synthetic report",
        body: "## Today\n\n- Shipped",
        tagLinks: false,
      },
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const delivered = await parseSinkedMessage(result.data.messageId);
    expect(delivered?.from?.value[0]?.address).toBe(address);
    expect(delivered?.subject).toBe("Synthetic report");
    expect(delivered?.text).toContain("## Today");
    expect(delivered?.html).toContain("<h2>Today</h2>");
    expect(delivered?.headers.has("auto-submitted")).toBe(false);
    expect(result.data.toAddress).toBe("report@example.org");
    expect(result.data.sentFolder).toBe(MAIL_SINK_DIR);
  });

  it("sinks a threaded no-UTM reply to Reply-To and refuses a stale inbox", async () => {
    useLocalTestMailbox();
    expect(isMailSinkActive()).toBe(true);
    const input = {
      messageUid: parent.uid,
      uidValidity: parent.uidValidity,
      body: "[Article](https://unbottled.ai/story/article)",
      tagLinks: false,
    };
    const stale = await SystemMailboxRepository.reply(
      { ...input, uidValidity: 1 },
      undefined,
      logger,
      t,
    );
    expect(stale.success).toBe(false);
    const result = await SystemMailboxRepository.reply(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const delivered = await parseSinkedMessage(result.data.messageId);
    expect(delivered?.subject).toBe(parent.subject);
    expect(delivered?.inReplyTo).toBe(parent.messageId);
    expect(delivered?.references).toEqual([
      "<root@example.net>",
      parent.messageId,
    ]);
    expect(delivered?.text).toContain(input.body);
    expect(delivered?.html).toContain(
      'href="https://unbottled.ai/story/article"',
    );
    expect(delivered?.html).not.toContain("utm_");
    expect(result.data.toAddress).toBe("reply@example.net");
  });

  it("blocks list and CRM opt-outs and requires the list before sending", async () => {
    useLocalTestMailbox();
    const deps = SystemMailboxRepository.deps;
    SystemMailboxRepository.deps = {
      ...deps,
      hasOutreachOptOut: (email) =>
        Promise.resolve(email === "crm@example.net"),
      sendRaw: () => Promise.reject(new Error("Send must not be called")),
    };
    for (const to of ["hi@a.blocked.example", "crm@example.net"]) {
      const result = await SystemMailboxRepository.sendMarkdown(
        { to, subject: "Test", body: "Test", tagLinks: false },
        undefined,
        logger,
        t,
      );
      expect(result.success ? "" : result.message).toBe(
        t("errors.suppressedRecipient"),
      );
    }
    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      loadSuppressionList: () => Promise.resolve(null),
    };
    const result = await SystemMailboxRepository.sendMarkdown(
      { subject: "Test", body: "Test", tagLinks: false },
      undefined,
      logger,
      t,
    );
    expect(result.success ? "" : result.message).toBe(
      t("errors.suppressionUnavailable"),
    );
  });

  it("deduplicates exact message UIDs and reports those missing from the inbox", async () => {
    useLocalTestMailbox();
    const submitted: number[][] = [];
    SystemMailboxRepository.deps = {
      ...SystemMailboxRepository.deps,
      markSeen: (_config, validity, uids) => {
        if (validity !== parent.uidValidity) {
          return Promise.resolve(null);
        }
        submitted.push(uids);
        return Promise.resolve([42]);
      },
    };
    const input = {
      uidValidity: parent.uidValidity,
      messageUids: ["42", "22", "42"],
    };
    const result = await SystemMailboxRepository.markSeen(input, logger, t);
    expect(result.success && result.data).toEqual({
      markedUids: [42],
      missingUids: [22],
    });
    const stale = await SystemMailboxRepository.markSeen(
      { ...input, uidValidity: 5 },
      logger,
      t,
    );
    expect(stale.success ? "" : stale.message).toBe(t("errors.staleInbox"));
    expect(submitted).toEqual([[42, 22]]);
  });
});
