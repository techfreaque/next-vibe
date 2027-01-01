/**
 * System mailbox - config resolution, message composition, send path (mocked
 * transport + rate guard) and the daily report composer. No network, no DB.
 */

import { createHash } from "node:crypto";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { describe, expect, it, vi } from "vitest";

import { messengerEnv } from "../env";
import { hasNeverContactRecipient } from "../never-contact";
import type { MessengerAccount } from "../accounts/db";
import { composeMessage, isValidRecipient } from "./compose";
import type { SystemMailboxEnvValues } from "./config";
import { resolveSystemMailboxConfig } from "./config";
import { scopedTranslation } from "./i18n";
import { describeImapFailure, describeInboxFailure } from "./imap-ops";
import { MailListFolder } from "./enum";
import inboxDefinition from "./inbox/definition";
import sendDefinition from "./send/definition";
import sendMarkdownDefinition from "./send-markdown/definition";
import { PLATFORM_SENDER } from "./platform-send";
import type { ReportQueryRunner, ReportRow } from "./report/composer";
import { collectReportData, composeReport } from "./report/composer";
import type { SystemMailboxDeps } from "./repository";
import { SystemMailboxRepository } from "./repository";

const ENV: SystemMailboxEnvValues = {
  THEA_MAIL_ADDRESS: "ops@example.com",
  THEA_MAIL_HOST: "mail.example.com",
  THEA_MAIL_PASSWORD: "test-secret",
  THEA_MAIL_REPORT_TO: "founder@example.com",
  THEA_MAIL_RATE_LIMIT_PER_HOUR: 3,
};

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const platformAccountId = "00000000-0000-4000-8000-000000000002";
const platformImap = {
  host: "platform-mail.example.test",
  port: 993,
  secure: true,
  username: "platform@example.test",
  password: "platform-fixture-password",
};
const platformRaw = Buffer.from(
  "Message-ID: <platform@example.test>\r\n\r\nBody",
);

describe("describeImapFailure", () => {
  it("keeps inbox connection codes without server text or mailbox addresses", () => {
    const config = {
      host: "mail.example.com",
      port: 993,
      secure: true,
      username: "ops@example.com",
      password: "fixturepassword",
    };
    const error = Object.assign(
      new Error("Authentication failed for ops@example.com"),
      {
        type: "no",
        textCode: "fixturepassword",
        source: "authentication",
      },
    );
    expect(describeInboxFailure(config, error)).toEqual({
      phase: "unknown",
      kind: "imap-error",
      source: "authentication",
      status: "no",
      responseCode: null,
      socketCodes: [],
    });
  });

  it("includes the connection and server response while redacting credentials", () => {
    const password = 'test"secret';
    const error = Object.assign(
      new Error(`Authentication failed. "${password}" or "test\\"secret"`),
      {
        type: "no",
        textCode: "AUTHENTICATIONFAILED",
        source: "authentication",
      },
    );
    expect(
      describeImapFailure(
        {
          host: "mail.example.com",
          port: 993,
          secure: true,
          username: "ops@example.com",
          password,
        },
        error,
      ),
    ).toEqual({
      host: "mail.example.com",
      port: 993,
      tls: true,
      responseText: 'Authentication failed. "[redacted]" or "[redacted]"',
      status: "no",
      responseCode: "AUTHENTICATIONFAILED",
      source: "authentication",
    });
  });
});

function makeRow(overrides: Partial<MessengerAccount>): MessengerAccount {
  // Minimal row; unrelated columns are irrelevant to config resolution.
  const base: Partial<MessengerAccount> = {
    id: "00000000-0000-4000-8000-000000000001",
    smtpFromName: "Platform",
    isSystem: true,
  };
  return { ...base, ...overrides } as MessengerAccount;
}

describe("resolveSystemMailboxConfig", () => {
  it("resolves host, user and ports from env", () => {
    const config = resolveSystemMailboxConfig(null, ENV);
    expect(config).not.toBeNull();
    expect(config?.smtp).toMatchObject({
      host: "mail.example.com",
      port: 465,
      secure: true,
      username: "ops@example.com",
    });
    expect(config?.imap).toMatchObject({
      host: "mail.example.com",
      port: 993,
      secure: true,
      username: "ops@example.com",
    });
    expect(config?.rateLimitPerHour).toBe(3);
    expect(config?.reportTo).toBe("founder@example.com");
  });

  it("returns null when the password is missing everywhere", () => {
    expect(
      resolveSystemMailboxConfig(null, {
        ...ENV,
        THEA_MAIL_PASSWORD: undefined,
      }),
    ).toBeNull();
  });

  it("lets env win and the designated row fill the gaps", () => {
    const row = makeRow({
      smtpHost: "row.example.com",
      smtpFromEmail: "row@example.com",
      smtpUsername: "row@example.com",
    });
    const gap = resolveSystemMailboxConfig(row, {
      THEA_MAIL_PASSWORD: "pw",
    });
    expect(gap?.smtp.host).toBe("row.example.com");
    expect(gap?.accountId).toBe(row.id);
    const env = resolveSystemMailboxConfig(row, ENV);
    expect(env?.smtp.host).toBe("mail.example.com");
    expect(env?.address).toBe("ops@example.com");
  });
});

describe("composeMessage", () => {
  const config = resolveSystemMailboxConfig(null, ENV);

  it("builds a plain-text RFC822 message with the right headers", async () => {
    expect(config).not.toBeNull();
    if (!config) {
      return;
    }
    const msg = await composeMessage(config, {
      to: "founder@example.com",
      subject: "Hello\r\nBcc: evil@example.com",
      text: "Body line",
    });
    const raw = msg.raw.toString("utf8");
    expect(raw).toContain("To: founder@example.com");
    expect(raw).toContain("ops@example.com");
    expect(raw).toContain("Body line");
    expect(raw).not.toMatch(/^Bcc:/m);
    expect(msg.subject).toBe("Hello Bcc: evil@example.com");
    expect(msg.messageId).toMatch(/^<.+@example\.com>$/);
  });

  it("includes the shared operator logo in the raw system mailbox message", async () => {
    if (!config) {
      return expect.unreachable("Expected a system mailbox configuration");
    }
    const composed = await composeMessage(config, {
      to: "operator@example.invalid",
      subject: "Operator report",
      text: "Report body",
      html: '<img src="cid:logo@unbottled.ai" alt="">',
    });
    const raw = composed.raw.toString("utf8");
    expect(raw).toContain("Content-ID: <logo@unbottled.ai>");
    expect(raw).toContain("Content-Type: multipart/alternative;");
  });

  it("accepts exactly one recipient", () => {
    expect(isValidRecipient("a@b.co")).toBe(true);
    expect(isValidRecipient("a@b.co, c@d.co")).toBe(false);
    expect(isValidRecipient("a@b.co;c@d.co")).toBe(false);
    expect(isValidRecipient("nope")).toBe(false);
  });
});

interface Calls {
  platform?: string[];
  sent: string[];
  waiting?: string[];
  appended: number;
  recorded: number;
}

function makeDeps(
  state: {
    sentLastHour: number;
    appendFails?: boolean;
    smtpFails?: boolean;
    production?: boolean;
  },
  calls: Calls,
): SystemMailboxDeps {
  return {
    env: () => ENV,
    loadRow: () => Promise.resolve(makeRow({ id: "acc-1" })),
    sendRaw: (config, message) => {
      expect(config.smtp.host).toBe(ENV.THEA_MAIL_HOST);
      if (state.smtpFails) {
        return Promise.reject(new Error("550 rejected"));
      }
      calls.sent.push(message.to);
      return Promise.resolve();
    },
    appendSent: (config, raw) => {
      if (state.production) {
        expect(config).toEqual(platformImap);
        expect(raw).toBe(platformRaw);
      }
      if (state.appendFails) {
        return Promise.reject(
          Object.assign(new Error("Mailbox temporarily unavailable"), {
            type: "NO",
            textCode: "UNAVAILABLE",
          }),
        );
      }
      calls.appended += 1;
      return Promise.resolve("Sent");
    },
    loadPlatformImap: (accountId) => {
      expect(accountId).toBe(platformAccountId);
      return Promise.resolve(platformImap);
    },
    countSentSince: () => Promise.resolve(state.sentLastHour),
    keepWaiting: ({ message }) => {
      calls.waiting?.push(message.to);
      return Promise.resolve();
    },
    recordSent: () => {
      calls.recorded += 1;
      return Promise.resolve();
    },
    listInbox: () =>
      Promise.resolve({
        uidValidity: 1,
        unreadCount: 0,
        matchingCount: 0,
        messages: [],
      }),
    readMessage: () => Promise.resolve(null),
    readMessageAttachments: () => Promise.resolve(null),
    markSeen: () => Promise.resolve([]),
    isSharedSuppressed: () => Promise.resolve(false),
    hasOutreachOptOut: () => Promise.resolve(false),
    now: () => new Date("2026-11-07T10:00:00Z"),
    isProduction: () => state.production === true,
    sendPlatform: (mail) => {
      calls.platform?.push(mail.to);
      return Promise.resolve({
        ok: !state.smtpFails,
        detail: state.smtpFails ? "550 rejected" : "sent",
        messageId: "<platform@example.test>",
        sentCopy: { accountId: platformAccountId, raw: platformRaw },
      });
    },
  };
}

describe("SystemMailboxRepository.send", () => {
  const input = { to: "founder@example.com", subject: "Hi", text: "Body" };

  it("sends, records and files the message in Sent", async () => {
    const calls: Calls = { sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps({ sentLastHour: 0 }, calls);
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.storedInSent).toBe(true);
      expect(result.data.sentFolder).toBe("Sent");
      expect(result.data.sentLastHour).toBe(1);
    }
    expect(calls).toEqual({
      sent: ["founder@example.com"],
      appended: 1,
      recorded: 1,
    });
  });

  it("files the production copy in the IMAP account selected for platform SMTP", async () => {
    const calls: Calls = { platform: [], sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps(
      { sentLastHour: 0, production: true },
      calls,
    );
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.from).toBe(PLATFORM_SENDER);
      expect(result.data.messageId).toBe("<platform@example.test>");
      expect(result.data.storedInSent).toBe(true);
      expect(result.data.sentFolder).toBe("Sent");
    }
    expect(calls.platform).toEqual(["founder@example.com"]);
    expect(calls.sent).toEqual([]);
    expect(calls.appended).toBe(1);
    expect(calls.recorded).toBe(0);
  });

  it("reports an IMAP rejection after platform SMTP without failing delivery", async () => {
    const calls: Calls = { platform: [], sent: [], appended: 0, recorded: 0 };
    const error = vi.fn();
    SystemMailboxRepository.deps = makeDeps(
      { sentLastHour: 0, production: true, appendFails: true },
      calls,
    );
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      { ...logger, error },
      t,
    );
    expect(result).toMatchObject({
      success: true,
      data: { storedInSent: false, sentFolder: null },
    });
    expect(calls.platform).toHaveLength(1);
    expect(error).toHaveBeenCalledWith(
      "System mailbox Sent append failed",
      expect.objectContaining({
        responseText: "Mailbox temporarily unavailable",
        status: "NO",
        responseCode: "UNAVAILABLE",
      }),
    );
  });

  it("leaves Sent untouched if platform SMTP rejects the message", async () => {
    const calls: Calls = { platform: [], sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps(
      { sentLastHour: 0, production: true, smtpFails: true },
      calls,
    );
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(false);
    expect(calls.appended).toBe(0);
  });

  it("reports missing IMAP configuration for the selected SMTP account", async () => {
    const calls: Calls = { platform: [], sent: [], appended: 0, recorded: 0 };
    const error = vi.fn();
    SystemMailboxRepository.deps = {
      ...makeDeps({ sentLastHour: 0, production: true }, calls),
      loadPlatformImap: () => Promise.resolve(null),
    };
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      { ...logger, error },
      t,
    );
    expect(result).toMatchObject({
      success: true,
      data: { storedInSent: false, sentFolder: null },
    });
    expect(calls.appended).toBe(0);
    expect(error).toHaveBeenCalledWith(
      "System mailbox Sent account has no IMAP configuration",
      { accountId: platformAccountId },
    );
  });

  it("keeps a mail over the hourly limit waiting instead of refusing it", async () => {
    const calls: Calls = { sent: [], waiting: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps({ sentLastHour: 3 }, calls);
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result).toMatchObject({
      success: true,
      data: { waiting: true, storedInSent: false, sentLastHour: 3 },
    });
    expect(calls).toEqual({
      sent: [],
      waiting: [input.to],
      appended: 0,
      recorded: 0,
    });
  });

  it("keeps a mail the mail server refuses for now", async () => {
    const calls: Calls = { sent: [], waiting: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = {
      ...makeDeps({ sentLastHour: 0 }, calls),
      sendRaw: () =>
        Promise.reject(
          Object.assign(new Error("451 later"), {
            code: "EMESSAGE",
            command: "DATA",
            response: "451 4.7.1 later",
            responseCode: 451,
          }),
        ),
    };
    expect(
      await SystemMailboxRepository.send(input, undefined, logger, t),
    ).toMatchObject({ success: true, data: { waiting: true } });
    expect(calls.waiting).toEqual([input.to]);
  });

  it("leaves the last part of the limit to answers on tickets", async () => {
    const calls: Calls = { sent: [], waiting: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps({ sentLastHour: 2 }, calls);
    await SystemMailboxRepository.send(input, undefined, logger, t);
    expect(calls.sent).toEqual([]);
    const answer = await SystemMailboxRepository.send(
      { ...input, subject: "Re: [#T-42] Hi" },
      undefined,
      logger,
      t,
    );
    expect(answer).toMatchObject({ success: true, data: { waiting: false } });
    expect(calls.sent).toEqual([input.to]);
  });

  it("still succeeds when only the Sent append fails", async () => {
    const calls: Calls = { sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps(
      { sentLastHour: 0, appendFails: true },
      calls,
    );
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.storedInSent).toBe(false);
      expect(result.data.sentFolder).toBeNull();
    }
    expect(calls.recorded).toBe(1);
  });

  it("fails and records nothing when SMTP rejects", async () => {
    const calls: Calls = { sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps(
      { sentLastHour: 0, smtpFails: true },
      calls,
    );
    const result = await SystemMailboxRepository.send(
      input,
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(false);
    expect(calls.recorded).toBe(0);
    expect(calls.appended).toBe(0);
  });

  it("rejects a recipient list before touching the transport", async () => {
    const calls: Calls = { sent: [], appended: 0, recorded: 0 };
    SystemMailboxRepository.deps = makeDeps({ sentLastHour: 0 }, calls);
    const result = await SystemMailboxRepository.send(
      { ...input, to: "a@b.co, c@d.co" },
      undefined,
      logger,
      t,
    );
    expect(result.success).toBe(false);
    expect(calls.sent).toEqual([]);
  });
});

function runner(
  rows: Record<string, ReportRow[]>,
  missing: string[],
): ReportQueryRunner {
  return {
    tableExists: (table) => Promise.resolve(!missing.includes(table)),
    rows: (query) => {
      for (const [needle, value] of Object.entries(rows)) {
        if (query.includes(needle)) {
          return Promise.resolve(value);
        }
      }
      return Promise.resolve([]);
    },
  };
}

describe("daily report composer", () => {
  it("composes a plain-text report and skips sections with missing tables", async () => {
    const data = await collectReportData(
      runner(
        {
          "FROM users": [{ new_users: "4", previous_users: "3", total_users: "120" }],
          "FROM credit_transactions": [
            { spent: 12.5, bought: 40, usage_events: 9 },
          ],
          "FROM error_logs": [{ distinct_errors: 2, occurrences: 7 }],
        },
        ["task_incidents", "growth_journeys"],
      ),
      {
        now: new Date("2026-11-07T06:00:00Z"),
        windowHours: 24,
        instance: "unbottled",
      },
    );
    const report = composeReport(data);
    expect(report.subject).toBe("[unbottled] Daily status Nov 7, 2026");
    expect(report.body).toContain("SIGNUPS");
    expect(report.body).toContain("New users: 4 · Compare with the preceding period: 3");
    expect(report.body).not.toContain("Automated sign-ups");
    expect(report.body).toContain("Credits spent: 12.5");
    expect(report.body).toContain("Distinct errors: 2 (7 occurrences)");
    expect(report.body).toContain("SKIPPED");
    expect(report.skippedKeys).toEqual(["funnel", "incidents"]);
    expect(report.sectionKeys).toContain("signups");
    expect(report.body).not.toContain("<");
  });

  it("names automated sign-ups on a line of their own", async () => {
    const data = await collectReportData(
      runner(
        {
          automated_signups: [{ automated: "3" }],
          signup_wave_pool: [
            {
              wave: "wave:2026-11-06:windows-chrome-141-2204ee",
              accounts: "3",
            },
          ],
          "FROM users": [{ new_users: "4", total_users: "120" }],
        },
        [],
      ),
      {
        now: new Date("2026-11-07T06:00:00Z"),
        windowHours: 24,
        instance: "unbottled",
      },
    );
    expect(composeReport(data).body).toContain(
      "Automated sign-ups: 3 (counted in new users)",
    );
    expect(composeReport(data).body).toContain(
      "Free credits now shared by a sign-up wave: 3 accounts, Chrome 141, windows, 2026-11-06. Undo: vibe signup-waves --undo=wave:2026-11-06:windows-chrome-141-2204ee --dryRun=false",
    );
  });

  it("skips a section whose query throws instead of failing the report", async () => {
    const failing: ReportQueryRunner = {
      tableExists: () => Promise.resolve(true),
      rows: () => Promise.reject(new Error("boom")),
    };
    const data = await collectReportData(failing, {
      now: new Date("2026-11-07T06:00:00Z"),
      windowHours: 24,
      instance: "unbottled",
    });
    expect(data.sections).toEqual([]);
    expect(data.skipped.length).toBe(8);
    expect(composeReport(data).body).toContain("boom");
  });
});

describe("system-mailbox inbox request schema", () => {
  it("accepts admin inbox limits up to 200 and rejects out-of-range values", () => {
    expect(
      inboxDefinition.GET.requestSchema.safeParse({
        unreadOnly: true,
        limit: 100,
      }).success,
    ).toBe(true);
    expect(
      inboxDefinition.GET.requestSchema.safeParse({
        unreadOnly: false,
        limit: 200,
      }).success,
    ).toBe(true);
    expect(
      inboxDefinition.GET.requestSchema.safeParse({
        unreadOnly: true,
        limit: 0,
      }).success,
    ).toBe(false);
    expect(
      inboxDefinition.GET.requestSchema.safeParse({
        unreadOnly: true,
        limit: 201,
      }).success,
    ).toBe(false);
  });

  it("accepts an omitted folder or Sent and rejects other folders", () => {
    const parsed = inboxDefinition.GET.requestSchema.safeParse({});
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.folder).toBeUndefined();
    expect(
      inboxDefinition.GET.requestSchema.safeParse({
        folder: MailListFolder.SENT,
      }).success,
    ).toBe(true);
    expect(
      inboxDefinition.GET.requestSchema.safeParse({ folder: "Trash" }).success,
    ).toBe(false);
  });
});

describe("system-mailbox send body", () => {
  it("rejects an empty or blank body before anything is sent", () => {
    const base = { to: "a@example.com", subject: "s" };
    expect(
      sendMarkdownDefinition.POST.requestSchema.safeParse({ ...base, body: "" })
        .success,
    ).toBe(false);
    expect(
      sendMarkdownDefinition.POST.requestSchema.safeParse({
        ...base,
        body: "  \n ",
      }).success,
    ).toBe(false);
    expect(
      sendDefinition.POST.requestSchema.safeParse({ ...base, body: " \n" })
        .success,
    ).toBe(false);
  });
});

describe("never-contact list", () => {
  const blocked = "blocked@example.com";

  it("refuses a listed address in the mailbox send path before sending", async () => {
    messengerEnv.MAIL_NEVER_CONTACT = `Other@example.com, ${blocked}`;
    try {
      const calls: Calls = { sent: [], appended: 0, recorded: 0 };
      SystemMailboxRepository.deps = makeDeps({ sentLastHour: 0 }, calls);
      const result = await SystemMailboxRepository.send(
        { to: blocked.toUpperCase(), subject: "Hi", text: "Body" },
        undefined,
        logger,
        t,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
        expect(result.message).toBe(t("errors.neverContactRecipient"));
      }
      expect(calls.sent).toEqual([]);
      expect(calls.recorded).toBe(0);
    } finally {
      messengerEnv.MAIL_NEVER_CONTACT = undefined;
    }
  });

  it("matches sha256 digests and cc fields, and ignores unlisted addresses", () => {
    const digest = createHash("sha256").update(blocked).digest("hex");
    messengerEnv.MAIL_NEVER_CONTACT = digest;
    try {
      expect(hasNeverContactRecipient(blocked)).toBe(true);
      expect(hasNeverContactRecipient("x@example.com", `A <${blocked}>`)).toBe(
        true,
      );
      expect(hasNeverContactRecipient("x@example.com")).toBe(false);
    } finally {
      messengerEnv.MAIL_NEVER_CONTACT = undefined;
    }
  });
});
