import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  mock,
  test,
} from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { SendMailOptions } from "nodemailer";
import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

import { messengerAccounts } from "../db";
import { SYSTEM_MAIL_ACCOUNT_NAME } from "./account";
import { scopedTranslation } from "./i18n";
import { mailProblem, SystemMailRepository } from "./repository";

const sent: SendMailOptions[] = [];
let connection: SMTPTransport.Options = {};
let refusal: Error | undefined;

void mock.module("nodemailer", () => ({
  ...nodemailer,
  createTransport: (
    options: SMTPTransport.Options,
  ): {
    sendMail: (mail: SendMailOptions) => Promise<void>;
    close: () => void;
  } => {
    connection = options;
    return {
      sendMail: (mail: SendMailOptions): Promise<void> => {
        sent.push(mail);
        return refusal ? Promise.reject(refusal) : Promise.resolve();
      },
      close: (): void => undefined,
    };
  },
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const id = crypto.randomUUID();
const email = `system-mail-${id}@example.invalid`;
const user: JwtPrivatePayloadType = {
  isPublic: false,
  id,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};
const login = {
  sender: "office@example.com",
  senderName: "Example Ltd",
  host: "smtp.example.com",
  port: 587,
  username: "office",
  password: "first-password",
};
const account = eq(messengerAccounts.name, SYSTEM_MAIL_ACCOUNT_NAME);

afterAll(async () => {
  await db.delete(messengerAccounts).where(account);
  await db.delete(users).where(eq(users.id, id));
});

beforeAll(async () => {
  await db.insert(users).values({
    id,
    email,
    password: "not-a-login",
    privateName: "Fixture",
    publicName: "Fixture",
    locale: defaultLocale,
  });
});

describe("mail setup", () => {
  beforeEach(async () => {
    sent.length = 0;
    refusal = undefined;
    await db.delete(messengerAccounts).where(account);
  });

  test("sends a mail to the administrator, then saves the account", async () => {
    const result = await SystemMailRepository.save(login, user, logger, t);
    expect(result.success && result.data.sentTo).toBe(email);
    expect(sent.map(({ to }) => to)).toEqual([email]);
    expect(connection).toMatchObject({ secure: false, requireTLS: true });
    const state = await SystemMailRepository.read();
    expect(state.success && state.data).toMatchObject({
      sender: login.sender,
      server: login.host,
    });
  });

  test("a second save changes the account and keeps its inbox settings", async () => {
    await SystemMailRepository.save(login, user, logger, t);
    await db
      .update(messengerAccounts)
      .set({ imapHost: "imap.example.com" })
      .where(account);
    await SystemMailRepository.save(
      { ...login, port: 465, password: "second-password" },
      user,
      logger,
      t,
    );
    expect(connection.secure).toBe(true);
    const rows = await db.select().from(messengerAccounts).where(account);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      smtpPassword: "second-password",
      imapHost: "imap.example.com",
    });
  });

  test("a refused password saves nothing and says what is wrong", async () => {
    refusal = Object.assign(new Error("535 no"), { code: "EAUTH" });
    const result = await SystemMailRepository.save(login, user, logger, t);
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toBe(
      t("errors.login", { server: login.host, detail: "535 no" }),
    );
    expect(await db.select().from(messengerAccounts).where(account)).toEqual(
      [],
    );
  });

  test("names what a person can correct", () => {
    expect(
      ["EAUTH", "ENOTFOUND", "EENVELOPE", undefined].map(mailProblem),
    ).toEqual(["login", "unreachable", "sender", "other"]);
  });
});
