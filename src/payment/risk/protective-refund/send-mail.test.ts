import { PGlite } from "@electric-sql/pglite";
import { render } from "@react-email/render";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { createEndpointLogger } from "next-vibe/logger/server";

import type {
  PlatformMailInput,
  PlatformMailResult,
} from "@/messenger/system-mailbox/platform-send";

import type { sendReversalOpsMail } from "../../refund/ops-mail";

const pg = new PGlite();
const db = drizzle(pg);
const messages: PlatformMailInput[] = [];
const opsNotices: Array<{
  target: Parameters<typeof sendReversalOpsMail>[0];
  notice: Parameters<typeof sendReversalOpsMail>[1];
}> = [];
void mock.module("next-vibe/database", () => ({ db }));
void mock.module("../../refund/ops-mail", () => ({
  sendReversalOpsMail: (...[target, notice]: Parameters<typeof sendReversalOpsMail>): Promise<void> => {
    opsNotices.push({ target, notice });
    return Promise.resolve();
  },
}));
let nextMailResult: PlatformMailResult = { ok: true, detail: "sent" };
void mock.module("@/messenger/system-mailbox/platform-send", () => ({
  PLATFORM_SENDER: "billing@example.test",
  isProductionMailer: (): boolean => false,
  sendViaPlatformMailer: (
    message: PlatformMailInput,
  ): Promise<PlatformMailResult> => {
    messages.push(message);
    return Promise.resolve(nextMailResult);
  },
}));

const owner = crypto.randomUUID();
const caseId = crypto.randomUUID();
const logger = createEndpointLogger(false, "en-GB");

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, email text, locale text);
    CREATE TABLE payment_protective_refund_cases (
      id uuid PRIMARY KEY, user_id uuid, mail_claimed_at timestamptz, mail_sent_at timestamptz
    );
    CREATE TABLE payment_protective_refund_memberships (id uuid, case_id uuid, status text);
    INSERT INTO payment_protective_refund_memberships VALUES (gen_random_uuid(), '${caseId}', 'canceled');
    INSERT INTO users VALUES ('${owner}', 'buyer@example.test', 'en-GB');
    INSERT INTO payment_protective_refund_cases (id,user_id) VALUES ('${caseId}', '${owner}');
  `);
});
afterAll(async () => pg.close());

it("claims one grouped customer notice and shows the confirmed GBP amounts", async () => {
  const { sendProtectiveRefundNotice } = await import("./send-mail");
  const amounts = [
    { amountMinor: 1250, currency: "GBP" },
    { amountMinor: 975, currency: "GBP" },
  ];
  await Promise.all([
    sendProtectiveRefundNotice(caseId, owner, amounts, logger),
    sendProtectiveRefundNotice(caseId, owner, amounts, logger),
  ]);
  expect(opsNotices.length).toBeGreaterThan(0);
  opsNotices.length = 0;
  expect(await sendProtectiveRefundNotice(caseId, owner, amounts, logger)).toBe(
    "sent",
  );
  expect(opsNotices).toEqual([
    { target: { kind: "protective", caseId }, notice: "sent" },
  ]);
  expect(messages).toHaveLength(1);
  const [message] = messages;
  expect(message).toMatchObject({
    to: "buyer@example.test",
    subject: "We refunded your card payment",
    replyToEmail: "billing@example.test",
  });
  const body = message?.jsx ? await render(message.jsx) : "";
  expect(body).toContain("£12.50");
  expect(body).toContain("£9.75");
  expect(body).toContain("subscription/buy");
  expect(body).toContain(`subscription/history?refundCase=${caseId}#protective-refund-appeals`);
  expect(body).toContain("Appeal with ID check");
  expect(body).toContain("ended the plan it paid for");
  expect(body).not.toContain("reply to this email");
});

it("records the platform mailer failure detail when the notice cannot be confirmed", async () => {
  const { sendProtectiveRefundNotice } = await import("./send-mail");
  const failedCaseId = crypto.randomUUID();
  await pg.exec(
    `INSERT INTO payment_protective_refund_cases (id, user_id) VALUES ('${failedCaseId}', '${owner}');`,
  );
  nextMailResult = {
    ok: false,
    detail: "SMTP 421 temporary relay refusal",
  };
  const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const outcome = await sendProtectiveRefundNotice(
      failedCaseId,
      owner,
      [{ amountMinor: 500, currency: "EUR" }],
      logger,
    );
    expect(outcome).toBe("unconfirmed");
    expect(errorSpy).toHaveBeenCalledWith(
      "Protective refund notice could not be confirmed",
      {
        caseId: failedCaseId,
        detail: "SMTP 421 temporary relay refusal",
      },
    );
  } finally {
    nextMailResult = { ok: true, detail: "sent" };
    errorSpy.mockRestore();
  }
});
