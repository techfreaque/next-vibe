/**
 * Contact Repository
 * Handles data access and business logic for contact form submissions
 */

import "server-only";

import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { matchesAppOrigin } from "next-vibe/core/route/csrf";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { sanitizeTelemetryUrl } from "next-vibe/core/utils/telemetry-url";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import {
  reportRefusal,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { resolveMailAttachments } from "@/messenger/system-mailbox/attachments";

import { contacts, type NewContact } from "./db";
import type {
  ContactRequest,
  ContactRequestInput,
  ContactResponse,
} from "./definition";
import {
  ContactPriorityDB,
  ContactStatus,
  ContactSubject,
  ContactSubjectDB,
} from "./enum";
import type { ContactT } from "./i18n";
import { consumePublicContactQuota } from "./intake-rate-limit";
import { isContactMessageMissing } from "./message";
import { sendContactNotifications } from "./notifications";
import { withCurrentChatThread } from "./shared-thread";
import { sendAdminNotificationSms } from "./sms";
import { contactThreadAttachments } from "./thread-attachment/db";
import {
  ContactThreadAttachmentRepository,
  type ContactThreadAttachmentSummary,
} from "./thread-attachment/repository";
import { insertTicketAttachments } from "./tickets/attachments";
import { formatTicketRef } from "./tickets/constants";
import { contactTicketMessages } from "./tickets/db";
import { publishSupportTicketChanges } from "./tickets/list-invalidation";
import { localeForTicketMessages } from "./tickets/message-language";
import {
  SupportTicketRepository,
  ticketCategoryForSubject,
} from "./tickets/repository";

/** The raw fields as a caller sent them, before the category is checked. */
interface RawContactDefaultsInput {
  name?: string;
  subject?: string;
  priority?: string;
  message?: string;
}

const letters = (value: string): string =>
  value.toLowerCase().replaceAll(/[^a-z]/g, "");

/** The option a model named by its id ("subject.bugReport") or in words ("bug report"). */
function namedOption<T extends string>(
  options: readonly T[],
  text: string,
): T | undefined {
  const wanted = letters(text);
  return options.find(
    (value) =>
      letters(value) === wanted ||
      letters(value.slice(value.indexOf(".") + 1)) === wanted,
  );
}

const HEADER_LINE = /^[\s*_#]*(subject|priority)[\s*_]*:(.*)$/i;

/**
 * Models also write subject and priority as the first lines of the message and
 * leave the fields out (T-298: an urgent bug was filed as a question, and the
 * ticket showed "Subject: subject.bugReport"). Such lines become the fields. A
 * line that names no option, or contradicts a chosen field, stays text.
 */
function headerRepair(
  requestData: RawContactDefaultsInput,
): Partial<ContactRequestInput> {
  const { subject, priority, message } = requestData;
  if (typeof message !== "string") {
    return {};
  }
  const patch: Partial<ContactRequestInput> = {};
  const lines = message.trimStart().split("\n");
  while (lines.length > 0) {
    const [, field, text = ""] = HEADER_LINE.exec(lines[0] ?? "") ?? [];
    if (field?.toLowerCase() === "subject") {
      const named = namedOption(ContactSubjectDB, text);
      // The form's default is no choice of the caller.
      const open = !subject || subject === ContactSubject.HELP_SUPPORT;
      if (!named || !(open || subject === named)) {
        break;
      }
      patch.subject = named;
    } else if (field) {
      const named = namedOption(ContactPriorityDB, text);
      if (!named || (priority && priority !== named)) {
        break;
      }
      patch.priority = named;
    } else {
      break;
    }
    lines.shift();
  }
  const rest = lines.join("\n").trimStart();
  // Nothing but header lines: the message stays as it was written.
  return rest === "" || Object.keys(patch).length === 0
    ? patch
    : { ...patch, message: rest };
}

/**
 * A model's subject that is not one of the categories (prod 2026-12-19
 * d29ab9d4: deepseek-1214 wrote a subject line): a category named in other
 * words ("bugReport", "bug report") maps to it; any other text becomes the
 * message's first line under the default category, so nothing is lost.
 */
function subjectRepair(
  requestData: RawContactDefaultsInput,
): Partial<ContactRequestInput> {
  const { subject, message } = requestData;
  if (
    typeof subject !== "string" ||
    ContactSubjectDB.some((value) => value === subject)
  ) {
    return headerRepair(requestData);
  }
  const named = namedOption(ContactSubjectDB, subject);
  if (named) {
    return {
      subject: named,
      ...headerRepair({ ...requestData, subject: named }),
    };
  }
  return typeof message === "string" && subject.trim() !== ""
    ? {
        subject: ContactSubject.HELP_SUPPORT,
        message: `${subject.trim()}\n\n${message}`,
      }
    : { subject: ContactSubject.HELP_SUPPORT };
}

/**
 * Contact Repository Implementation
 * Handles contact form submissions
 */
export class ContactRepository {
  /**
   * A signed-in sender's name comes from the account when the caller left it
   * out (prod 2026-12-19 d29ab9d4: a model sent contact-form for a signed-in
   * user without name and was refused). Guests still have to type it; a
   * name the caller sent always wins.
   */
  static async getRequestDefaults(
    ctx: { user: JwtPayloadType; platform: Platform },
    requestData: RawContactDefaultsInput,
  ): Promise<Partial<ContactRequestInput>> {
    const patch: Partial<ContactRequestInput> =
      ctx.platform === Platform.AI ? subjectRepair(requestData) : {};
    const sent = requestData.name;
    if (ctx.user.isPublic || (typeof sent === "string" && sent.trim() !== "")) {
      return patch;
    }
    const [account] = await db
      .select({ privateName: users.privateName, publicName: users.publicName })
      .from(users)
      .where(eq(users.id, ctx.user.id));
    const name = account?.privateName.trim() || account?.publicName.trim();
    return name && name.length >= 2 ? { ...patch, name } : patch;
  }

  /**
   * Submit contact form
   */
  static async submitContactForm(
    input: ContactRequest,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: ContactT,
    request?: Pick<NextRequest, "headers" | "nextUrl">,
    /** The chat the call runs in (AI tool calls): "share this chat" target. */
    currentChat?: ToolExecutionContext,
  ): Promise<ResponseType<ContactResponse>> {
    const data = currentChat
      ? withCurrentChatThread(input, currentChat)
      : input;
    if (data.shareThread && !data.threadId) {
      return withRouteFailureSource(
        fail({
          message: t("threadAttachment.errors.invalidUpload"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "contact-missing-shared-thread",
      );
    }
    if (isContactMessageMissing(data)) {
      return reportRefusal(
        logger,
        "warn",
        "Rejected contact form submission with an empty message",
        {
          leadId: user.leadId,
          subject: data.subject,
        },
        withRouteFailureSource(
          fail({
            message: t("errors.validation.messageEmpty"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          }),
          "handler-result",
          "contact-empty-message",
        ),
      );
    }
    try {
      const { id: userId, leadId } = user;
      if (user.isPublic) {
        const retryAfterSeconds = await consumePublicContactQuota(
          leadId,
          request?.headers,
        );
        if (retryAfterSeconds > 0) {
          return withRouteFailureSource(
            fail({
              message: t("errors.intakeRateLimited", {
                seconds: retryAfterSeconds,
              }),
              errorType: ErrorResponseTypes.TOO_MANY_REQUESTS,
            }),
            "handler-result",
            "contact-intake-rate-limit",
            { retryAfterSeconds },
          );
        }
      }
      let email = data.email || undefined;
      let accountLocale: CountryLanguage | undefined;
      if (!user.isPublic) {
        // The JWT identifies the account. Read its address and locale together.
        const [account] = await db
          .select({ email: users.email, locale: users.locale })
          .from(users)
          .where(eq(users.id, user.id));
        email = account?.email;
        accountLocale = account?.locale;
      }

      const referer = request?.headers.get("referer") ?? null;
      const isAppPage =
        matchesAppOrigin(referer, coreEnv.NEXT_PUBLIC_APP_URL) ||
        (request && matchesAppOrigin(referer, request.nextUrl.origin));
      const page = isAppPage
        ? (sanitizeTelemetryUrl(referer)?.slice(0, 2048) ?? undefined)
        : undefined;

      logger.debug(t("repository.create.start"), {
        subject: data.subject,
        userId,
        leadId,
      });

      const prepared =
        data.shareThread && data.threadId
          ? await ContactThreadAttachmentRepository.prepare({
              threadId: data.threadId,
              rootFolderId: data.threadRootFolderId,
              threadExport: data.threadExport,
              user,
              locale,
              logger,
              t,
            })
          : undefined;
      if (prepared && !prepared.success) {
        return prepared;
      }
      const attachment = prepared?.data;
      const files = await resolveMailAttachments(data.attachments, {
        user,
        locale,
        logger,
        chat: currentChat,
      });
      if (!files.success) {
        return files;
      }

      // The ticket, opening message and consented snapshot commit together.
      const attachmentId = attachment ? crypto.randomUUID() : undefined;
      const contact = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(contacts)
          .values({
            name: data.name,
            email: email ?? null,
            subject: data.subject,
            category: ticketCategoryForSubject(data.subject),
            message: data.message,
            status: ContactStatus.NEW,
            priority: data.priority,
            userId,
            leadId,
            // Keep the opening locale as a regional hint for later replies.
            locale: localeForTicketMessages(
              [data.message],
              locale,
              accountLocale,
            ),
            page,
            createdAt: new Date(),
            updatedAt: new Date(),
            lastActivityAt: new Date(),
          })
          .returning();
        if (created) {
          const [opening] = await tx
            .insert(contactTicketMessages)
            .values(
              SupportTicketRepository.openingMessage(created, userId ?? null),
            )
            .returning({ id: contactTicketMessages.id });
          if (opening) {
            await insertTicketAttachments(tx, opening.id, files.data);
          }
          if (attachment && attachmentId) {
            await tx.insert(contactThreadAttachments).values({
              ...attachment,
              id: attachmentId,
              contactId: created.id,
            });
          }
        }
        return created;
      });

      if (!contact) {
        return fail({
          message: t("errors.repositoryCreateFailedForEmail", {
            email: email ?? "unknown",
          }),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }

      publishSupportTicketChanges([contact], logger);
      logger.debug(t("repository.create.success"), {
        contactId: contact.id,
        email,
        leadId,
      });

      const ticketRef = formatTicketRef(contact.ticketNumber);
      const response = {
        success: t("response.successTicket", { ticketRef }),
        messageId: contact.id,
        status: [ContactStatus.NEW],
      };

      const threadAttachment: ContactThreadAttachmentSummary | undefined =
        attachment && attachmentId
          ? {
              attachmentId,
              threadId: attachment.threadId,
              title: attachment.title,
              messageCount: attachment.messageCount,
              expiresAt: attachment.expiresAt,
            }
          : undefined;

      // Save first. All customer responses go through inbox review.
      // The incognito upload is stored above; it never rides along further.
      const smsData = { ...data, email, threadExport: undefined };
      await sendContactNotifications(
        {
          ...smsData,
          page,
          contactId: contact.id,
          ticketNumber: contact.ticketNumber,
          threadAttachment,
        },
        response,
        contact.id,
        user,
        locale,
        logger,
        t,
      );

      // Send optional SMS notifications (non-blocking)
      sendAdminNotificationSms(smsData, user, locale, logger, t).catch(
        (smsError) => {
          logger.warn(t("route.sms.admin.failed"), {
            error:
              smsError instanceof Error ? smsError.message : String(smsError),
            contactEmail: email,
          });
        },
      );

      return success(response);
    } catch (error) {
      const parsedError = parseError(error);
      logger.error(t("repository.create.error"), parsedError);
      return fail({
        message: t("errors.repositoryCreateFailedWithDetails", {
          error: parsedError.message,
          details: t("errors.repositoryCreateDetails"),
        }),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /**
   * Create contact directly (for seeds)
   */
  static async create(
    data: NewContact,
    logger: EndpointLogger,
    t: ContactT,
  ): Promise<ResponseType<ContactResponse>> {
    try {
      logger.debug(t("repository.seed.create.start"), {
        email: data.email,
      });

      const contactResult = await db
        .insert(contacts)
        .values({
          name: data.name,
          email: data.email,
          company: data.company,
          subject: data.subject,
          category: data.category ?? ticketCategoryForSubject(data.subject),
          message: data.message,
          status: data.status || ContactStatus.NEW,
          userId: data.userId || null,
          leadId: data.leadId,
          locale: data.locale,
          page: data.page,
          priority: data.priority,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      const contact = contactResult[0];

      if (!contact) {
        return fail({
          message: t("errors.repositoryCreateFailed", {
            error: t("errors.noContactReturned"),
          }),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
      await db
        .insert(contactTicketMessages)
        .values(
          SupportTicketRepository.openingMessage(contact, contact.userId),
        );
      publishSupportTicketChanges([contact], logger);

      return success({
        success: t("response.success"),
        messageId: contact.id,
        status: [data.status || ContactStatus.NEW],
      });
    } catch (error) {
      const parsedError = parseError(error);
      logger.error(t("repository.seed.create.error"), parsedError);
      return fail({
        message: t("errors.repositoryCreateFailed", {
          error: parsedError.message,
        }),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}
