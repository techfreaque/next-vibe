/**
 * Unified Messenger Send Repository
 * Routes all sends through the MessengerProvider interface - channel-agnostic.
 * Caller supplies accountId (from messenger_accounts); provider is resolved automatically.
 */

import "server-only";

import { and, eq, isNotNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import addressparser from "nodemailer/lib/addressparser";
import { z } from "zod";

import { messengerAccounts } from "../accounts/db";
import { MessengerProvider } from "../accounts/enum";
import { emails } from "../messages/db";
import type { SendMessageInput } from "../providers/provider";
import { getProviderByMessengerAccountId } from "../providers/registry";
import { buildReplyHeaders } from "../system-mailbox/mail-content";
import type {
  MessengerSendRequestOutput,
  MessengerSendResponseOutput,
} from "./definition";
import type { EmailSendT } from "./i18n";

export class MessengerSendRepository {
  static async send(
    data: MessengerSendRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: EmailSendT,
    locale: CountryLanguage,
  ): Promise<ResponseType<MessengerSendResponseOutput>> {
    try {
      logger.info("Messenger send: Processing request", {
        accountId: data.accountId,
        to: data.to,
        subject: data.subject,
        userId: user.id,
      });

      const providerResult = await getProviderByMessengerAccountId(
        data.accountId,
        locale,
      );
      if (!providerResult.success) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const provider = providerResult.data;

      let input: SendMessageInput = {
        to: data.to,
        toName: data.toName,
        subject: data.subject,
        text: data.text,
        html: data.html,
        replyTo: data.replyTo,
        senderName: data.senderName,
        leadId: data.leadId,
        campaignId: data.campaignId,
        userId: user.id,
      };
      if (data.replyMessageId) {
        const [parent] = await db
          .select({
            messageId: emails.messageId,
            from: emails.senderEmail,
            subject: emails.subject,
            references: emails.references,
            headers: emails.headers,
            fromAccount: messengerAccounts.smtpFromEmail,
          })
          .from(emails)
          .innerJoin(
            messengerAccounts,
            eq(emails.accountId, messengerAccounts.id),
          )
          .where(
            and(
              eq(emails.id, data.replyMessageId),
              eq(messengerAccounts.id, data.accountId),
              eq(messengerAccounts.provider, MessengerProvider.SMTP),
              eq(messengerAccounts.isSystem, false),
              isNotNull(emails.uid),
            ),
          );
        const addresses = parent
          ? addressparser(parent.from, { flatten: true })
          : [];
        const recipient = z.email().safeParse(addresses[0]?.address);
        const references =
          (parent?.references ?? parent?.headers?.references ?? "").match(
            /<[^<>]+>/g,
          ) ?? [];
        const reply = parent?.messageId
          ? buildReplyHeaders(parent.messageId, references)
          : undefined;
        if (
          !parent?.fromAccount ||
          !reply ||
          addresses.length !== 1 ||
          !recipient.success ||
          recipient.data.toLowerCase() === parent.fromAccount.toLowerCase()
        ) {
          return fail({
            message: t("errors.validation.description"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        input = {
          to: recipient.data,
          toName: addresses[0]?.name || undefined,
          subject: /^re:/i.test(parent.subject)
            ? parent.subject
            : `Re: ${parent.subject}`,
          text: data.text,
          reply,
          userId: user.id,
        };
      }
      const sendResult = await provider.send(input, logger, locale);

      if (!sendResult.success) {
        logger.error("Messenger send: Provider send failed", {
          error: sendResult.message,
          accountId: data.accountId,
          to: data.to,
        });
        return sendResult;
      }

      logger.info("Messenger send: Completed", {
        messageId: sendResult.data.messageId,
        provider: provider.name,
        channel: provider.channel,
      });

      return success({
        response: {
          storedLocally:
            sendResult.data.providerResponse?.startsWith("250 mail-sink ") ??
            false,
          messageId: sendResult.data.messageId,
          accountName: sendResult.data.accountName,
          channel: provider.channel,
          provider: provider.name,
          sentAt: new Date(),
        },
      });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error("Messenger send: Critical error", parsedError);
      return fail({
        message: t("errors.server.detail", { error: parsedError.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
