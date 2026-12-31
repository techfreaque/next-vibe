import { PGlite } from "@electric-sql/pglite";
import { render } from "@react-email/render";
import { afterAll, beforeAll, expect, it, mock, spyOn } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { installationModuleSettings } from "next-vibe/core/installation-modules/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { TicketAuthorType } from "@/contact/tickets/enum";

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
  sendReversalOpsMail: (
    ...[target, notice]: Parameters<typeof sendReversalOpsMail>
  ): Promise<void> => {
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
  // A mail asks which modules are on before it links to their pages.
  await pg.exec(looseTable(installationModuleSettings));
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, email text, locale text);
    CREATE TABLE contact (id uuid PRIMARY KEY, user_id uuid);
    CREATE TABLE contact_ticket_messages (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), contact_id uuid,
      author_type text, body text, created_at timestamp
    );
    CREATE TABLE api_unlock_verifications (user_id uuid, appeal_message text, created_at timestamp);
    CREATE TABLE payment_protective_refund_cases (
      id uuid PRIMARY KEY, user_id uuid, mail_claimed_at timestamptz, mail_sent_at timestamptz, completed_at timestamptz
    );
    CREATE TABLE payment_protective_refund_payments (
      payment_transaction_id uuid PRIMARY KEY, case_id uuid, confirmed_amount_minor bigint, confirmed_currency text
    );
    CREATE TABLE payment_transactions (id uuid PRIMARY KEY, provider text);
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
  expect(body).toContain(
    `subscription/history?refundCase=${caseId}&amp;lang=en-GB#protective-refund-appeals`,
  );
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

it("sends a notice the mailer deferred on the next run, once (prod v24dYPo_QMGalMbf)", async () => {
  const { sendProtectiveRefundNotice, sendDeferredProtectiveRefundNotices } =
    await import("./send-mail");
  const deferredCase = crypto.randomUUID();
  const uncertainCase = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO payment_protective_refund_cases (id, user_id, completed_at) VALUES ('${deferredCase}', '${owner}', now());
    INSERT INTO payment_protective_refund_cases (id, user_id, completed_at, mail_claimed_at) VALUES ('${uncertainCase}', '${owner}', now(), now());
    INSERT INTO payment_protective_refund_payments VALUES (gen_random_uuid(), '${deferredCase}', 900, 'EUR');
    INSERT INTO payment_protective_refund_payments VALUES (gen_random_uuid(), '${uncertainCase}', 900, 'EUR');
  `);
  messages.length = 0;
  nextMailResult = { ok: false, detail: "next slot in 33 s", deferred: true };
  expect(
    await sendProtectiveRefundNotice(
      deferredCase,
      owner,
      [{ amountMinor: 900, currency: "EUR" }],
      logger,
    ),
  ).toBe("pending");
  nextMailResult = { ok: true, detail: "sent" };
  expect(await sendDeferredProtectiveRefundNotices(20, logger)).toBe(1);
  expect(await sendDeferredProtectiveRefundNotices(20, logger)).toBe(0);
  // One held attempt, one real one; the uncertain case is never sent again.
  expect(messages).toHaveLength(2);
});

it("uses the buyer's newer written appeal for the refund notice and its links", async () => {
  const { sendProtectiveRefundNotice } = await import("./send-mail");
  const languageCase = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO payment_protective_refund_cases (id, user_id) VALUES ('${languageCase}', '${owner}');
    INSERT INTO contact (id, user_id) VALUES ('${languageCase}', '${owner}');
    INSERT INTO contact_ticket_messages (contact_id, author_type, body, created_at)
      VALUES ('${languageCase}', '${TicketAuthorType.USER}', 'Ich kann mich nicht mehr anmelden und brauche bitte Hilfe.', now() - interval '1 minute');
    INSERT INTO api_unlock_verifications (user_id, appeal_message, created_at)
      VALUES ('${owner}', 'Quiero apelar esta decisión y necesito ayuda para recuperar el acceso a mi cuenta.', now());
  `);
  expect(
    await sendProtectiveRefundNotice(
      languageCase,
      owner,
      [{ amountMinor: 900, currency: "EUR" }],
      logger,
    ),
  ).toBe("sent");
  const message = messages.at(-1);
  const html = message?.jsx ? await render(message.jsx) : "";
  expect(html).toContain('lang="es"');
  expect(html).toContain("/subscription/buy?lang=es-ES");
  expect(html).not.toContain("We refunded your card payment");
});

it("sends the refund notice in the account locale if correspondence cannot be read", async () => {
  const { sendProtectiveRefundNotice } = await import("./send-mail");
  const fallbackCase = crypto.randomUUID();
  await pg.query(
    "INSERT INTO payment_protective_refund_cases (id, user_id) VALUES ($1, $2)",
    [fallbackCase, owner],
  );
  await pg.exec(
    "ALTER TABLE contact_ticket_messages RENAME TO unavailable_messages",
  );
  const errorSpy = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const previousSends = messages.length;
    expect(
      await sendProtectiveRefundNotice(
        fallbackCase,
        owner,
        [{ amountMinor: 1250, currency: "GBP" }],
        logger,
      ),
    ).toBe("sent");
    expect(messages).toHaveLength(previousSends + 1);
    const message = messages.at(-1);
    const html = message?.jsx ? await render(message.jsx) : "";
    expect(html).toContain("/subscription/buy?lang=en-GB");
    expect(html).toContain("£12.50");
    expect(errorSpy).toHaveBeenCalledWith(
      "Account correspondence locale lookup failed",
      expect.objectContaining({
        userId: owner,
        error: expect.objectContaining({
          cause: expect.objectContaining({ code: "42P01" }),
        }),
      }),
    );
  } finally {
    errorSpy.mockRestore();
    await pg.exec(
      "ALTER TABLE unavailable_messages RENAME TO contact_ticket_messages",
    );
  }
});
