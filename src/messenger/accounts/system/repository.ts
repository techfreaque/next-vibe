import "server-only";

import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { createTransport } from "nodemailer";

import {
  hasNeverContactRecipient,
  neverContactMessage,
} from "../../never-contact";
import { EmailSecurityType } from "../../providers/email/enum";
import { isMailSinkActive } from "../../providers/email/mail-sink";
import { messengerAccounts } from "../db";
import { SYSTEM_MAIL_ACCOUNT_NAME, systemMailAccount } from "./account";
import type {
  SystemMailGetResponseOutput,
  SystemMailPostRequestOutput,
  SystemMailPostResponseOutput,
} from "./definition";
import type { SystemMailT } from "./i18n";

const TIMEOUT_MS = 15_000;
/** Port 465 speaks TLS from the start, every other port switches to it. */
const TLS_PORT = 465;

type MailProblem = "login" | "unreachable" | "sender" | "other";

/** What a person can correct, from the error of the mail server. */
export function mailProblem(code: string | undefined): MailProblem {
  switch (code) {
    case "EAUTH":
      return "login";
    case "EENVELOPE":
    case "EMESSAGE":
      return "sender";
    case "ECONNECTION":
    case "ECONNREFUSED":
    case "EDNS":
    case "ENOTFOUND":
    case "ESOCKET":
    case "ETIMEDOUT":
    case "ETLS":
      return "unreachable";
    default:
      return "other";
  }
}

export class SystemMailRepository {
  static async read(): Promise<ResponseType<SystemMailGetResponseOutput>> {
    const [account] = await db
      .select({
        sender: messengerAccounts.smtpFromEmail,
        server: messengerAccounts.smtpHost,
      })
      .from(messengerAccounts)
      .where(eq(messengerAccounts.name, SYSTEM_MAIL_ACCOUNT_NAME))
      .limit(1);
    return success({
      sender: account?.sender ?? null,
      server: account?.server ?? null,
      captured: isMailSinkActive(),
    });
  }

  /**
   * Sends a real mail to the administrator, also on a development server that
   * keeps all other mails, and saves the account only when that worked.
   */
  static async save(
    data: SystemMailPostRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: SystemMailT,
  ): Promise<ResponseType<SystemMailPostResponseOutput>> {
    const [admin] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, user.id))
      .limit(1);
    if (!admin) {
      return fail({
        message: t("errors.other", { detail: "" }),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (hasNeverContactRecipient(admin.email)) {
      return fail({
        message: neverContactMessage(),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const secure = data.port === TLS_PORT;
    const transport = createTransport({
      host: data.host,
      port: data.port,
      secure,
      requireTLS: !secure,
      auth: { user: data.username, pass: data.password },
      connectionTimeout: TIMEOUT_MS,
      greetingTimeout: TIMEOUT_MS,
      socketTimeout: TIMEOUT_MS,
    });
    try {
      await transport.sendMail({
        from: { name: data.senderName, address: data.sender },
        to: admin.email,
        subject: t("mail.subject", { name: data.senderName }),
        text: t("mail.text", { name: data.senderName }),
      });
    } catch (error) {
      const detail = parseError(error).message;
      const code =
        error instanceof Error && "code" in error
          ? String(error.code)
          : undefined;
      logger.info("The test mail of the mail setup failed", { code, detail });
      return fail({
        message: t(`errors.${mailProblem(code)}`, {
          server: data.host,
          detail,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    } finally {
      transport.close();
    }

    const login = {
      smtpHost: data.host,
      smtpPort: data.port,
      smtpSecurityType: secure
        ? EmailSecurityType.SSL
        : EmailSecurityType.STARTTLS,
      smtpUsername: data.username,
      smtpPassword: data.password,
      smtpFromEmail: data.sender,
      smtpFromName: data.senderName,
    };
    const updated = await db
      .update(messengerAccounts)
      .set({ ...login, updatedAt: new Date() })
      .where(eq(messengerAccounts.name, SYSTEM_MAIL_ACCOUNT_NAME))
      .returning({ id: messengerAccounts.id });
    if (updated.length === 0) {
      await db.insert(messengerAccounts).values(systemMailAccount(login));
    }
    return success({ sentTo: admin.email, captured: isMailSinkActive() });
  }
}
