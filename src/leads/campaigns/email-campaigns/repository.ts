/**
 * Email Campaigns Repository
 * Handles business logic and configuration for email campaign operations
 */

import "server-only";

import { render } from "@react-email/render";
import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import {
  getLanguageAndCountryFromLocale,
  getLanguageFromLocale,
  getLocaleFromLanguageAndCountry,
} from "next-vibe/core/i18n/core/language-utils";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import {
  emailCampaigns,
  emailJourneyVariants,
  leads,
} from "next-vibe/identity/lead/db";
import type { EmailCampaignStageValue } from "next-vibe/identity/lead/enum";
import {
  EmailCampaignStage as EmailCampaignStageEnum,
  EmailProvider,
  LeadStatus,
} from "next-vibe/identity/lead/enum";
import type { LeadWithEmailType } from "next-vibe/identity/lead/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { cronTasks, type NewCronTask } from "next-vibe/tasks/cron/db";
import { CronTaskPriority, TaskCategory } from "next-vibe/tasks/enum";
import { scheduleColumns, scheduleOf } from "next-vibe/tasks/schedule/stored";

import { contactClientRepository } from "@/contact/repository-client";
import { configScopedTranslation } from "@/env/i18n";
import { messengerAccounts } from "@/messenger/accounts/db";
import { CampaignType } from "@/messenger/accounts/enum";
import { MessageStatus } from "@/messenger/messages/enum";
import { hasRecipientDeliveryFailure } from "@/messenger/messages/recipient-delivery";
import { isNeverContactAddress } from "@/messenger/never-contact";
import { scopedTranslation as smtpScopedTranslation } from "@/messenger/providers/email/smtp-client/i18n";
import { SmtpRepository } from "@/messenger/providers/email/smtp-client/repository";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import { newsletterCampaigns } from "@/newsletter/db";
import { newsletterMailTemplate } from "@/newsletter/send/edition-mail";
import { loadReaderGroups } from "@/newsletter/send/reader-groups";
import { readNewsletterText, versionFor } from "@/newsletter/write/mail-text";

import { emailService } from "../emails";
import { emailRendererService } from "../emails/services/renderer";
import { campaignSchedulerService } from "../emails/services/scheduler";
import type {
  EmailCampaignsConfigGetResponseOutput,
  EmailCampaignsPostRequestOutput,
  EmailCampaignsPostResponseOutput,
} from "./definition";
import type { EmailCampaignsT } from "./i18n";

const STAGE_PRIORITIES: Record<string, number> = {
  [EmailCampaignStageEnum.NOT_STARTED]: 0,
  [EmailCampaignStageEnum.INITIAL]: 1,
  [EmailCampaignStageEnum.FOLLOWUP_1]: 2,
  [EmailCampaignStageEnum.FOLLOWUP_2]: 3,
  [EmailCampaignStageEnum.FOLLOWUP_3]: 4,
  [EmailCampaignStageEnum.NURTURE]: 5,
  [EmailCampaignStageEnum.REACTIVATION]: 6,
};

const ENABLED_STAGES = [
  EmailCampaignStageEnum.INITIAL,
  EmailCampaignStageEnum.FOLLOWUP_1,
  EmailCampaignStageEnum.FOLLOWUP_2,
  EmailCampaignStageEnum.FOLLOWUP_3,
  EmailCampaignStageEnum.NURTURE,
  EmailCampaignStageEnum.REACTIVATION,
];

const MARKETING_CAMPAIGN_TYPES = [
  CampaignType.LEAD_CAMPAIGN,
  CampaignType.NEWSLETTER,
  CampaignType.SIGNUP_NURTURE,
  CampaignType.RETENTION,
  CampaignType.WINBACK,
];

/**
 * Stage processing options
 */
interface StageProcessOptions {
  batchSize: number;
  dryRun: boolean;
  /** Only dispatch these campaign rows. */
  campaignIds?: string[];
}

/** processStage result: the endpoint counters plus send-log skips. */
export type StageProcessResult = EmailCampaignsPostResponseOutput & {
  /** Rows not sent because the address already got this mail. */
  duplicatesSkipped: number;
  /** Rows left alone because a concurrent dispatcher is sending them. */
  inFlightSkipped: number;
};

const EMAIL_CAMPAIGNS_TASK_ID = "email-campaigns";

function getDefaultConfig(): EmailCampaignsConfigGetResponseOutput {
  const isProduction = coreEnv.NODE_ENV === Environment.PRODUCTION;
  return {
    enabled: false,
    dryRun: !isProduction,
    batchSize: isProduction ? 100 : 10,
    maxEmailsPerRun: isProduction ? 500 : 10,
    schedule: isProduction ? "*/1 7-15 * * 1-5" : "*/3 * * * *",
    priority: CronTaskPriority.HIGH,
    timeout: 1800000,
    retries: 3,
    retryDelay: 30000,
  };
}

/**
 * Email Campaigns Repository
 */
export class EmailCampaignsRepository {
  static async getConfig(
    user: JwtPayloadType,
    t: EmailCampaignsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<EmailCampaignsConfigGetResponseOutput>> {
    try {
      logger.info("Fetching email campaigns config", { userId: user.id });

      const [existing] = await db
        .select()
        .from(cronTasks)
        .where(eq(cronTasks.id, EMAIL_CAMPAIGNS_TASK_ID))
        .limit(1);

      if (!existing) {
        return success(getDefaultConfig());
      }

      const defaults = getDefaultConfig();
      const taskInput = existing.taskInput;

      return success({
        enabled: existing.enabled,
        dryRun:
          typeof taskInput.dryRun === "boolean"
            ? taskInput.dryRun
            : defaults.dryRun,
        batchSize:
          typeof taskInput.batchSize === "number"
            ? taskInput.batchSize
            : defaults.batchSize,
        maxEmailsPerRun:
          typeof taskInput.maxEmailsPerRun === "number"
            ? taskInput.maxEmailsPerRun
            : defaults.maxEmailsPerRun,
        schedule: scheduleOf(existing),
        priority: existing.priority ?? defaults.priority,
        timeout: existing.timeout ?? defaults.timeout,
        retries: existing.retries ?? defaults.retries,
        retryDelay: existing.retryDelay ?? defaults.retryDelay,
      });
    } catch (error) {
      logger.error("Error fetching email campaigns config", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updateConfig(
    data: EmailCampaignsPostRequestOutput,
    user: JwtPayloadType,
    t: EmailCampaignsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<EmailCampaignsPostRequestOutput>> {
    try {
      logger.debug("Updating email campaigns config", {
        userId: user.id,
        enabled: data.enabled,
        dryRun: data.dryRun,
      });

      const columns = scheduleColumns(data.schedule, "UTC");
      if (!columns) {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (!data.enabled) {
        await db
          .delete(cronTasks)
          .where(eq(cronTasks.id, EMAIL_CAMPAIGNS_TASK_ID));
        logger.debug("Removed email-campaigns cron task (disabled)");
        return success();
      }

      const cronData: NewCronTask<EmailCampaignsPostRequestOutput> = {
        id: EMAIL_CAMPAIGNS_TASK_ID,
        shortId: EMAIL_CAMPAIGNS_TASK_ID,
        routeId: EMAIL_CAMPAIGNS_TASK_ID,
        displayName: "Email Campaigns",
        description: "Send automated email campaigns to leads",
        version: "1.0.0",
        category: TaskCategory.LEAD_MANAGEMENT,
        ...columns,
        enabled: true,
        priority: data.priority,
        timeout: data.timeout,
        retries: data.retries,
        retryDelay: data.retryDelay,
        taskInput: {
          enabled: data.enabled,
          dryRun: data.dryRun,
          batchSize: data.batchSize,
          maxEmailsPerRun: data.maxEmailsPerRun,
          schedule: data.schedule,
          priority: data.priority,
          timeout: data.timeout,
          retries: data.retries,
          retryDelay: data.retryDelay,
        },
        updatedAt: new Date(),
      };

      const [existing] = await db
        .select({ id: cronTasks.id })
        .from(cronTasks)
        .where(eq(cronTasks.id, EMAIL_CAMPAIGNS_TASK_ID))
        .limit(1);

      if (existing) {
        await db
          .update(cronTasks)
          .set(cronData)
          .where(eq(cronTasks.id, EMAIL_CAMPAIGNS_TASK_ID));
      } else {
        await db.insert(cronTasks).values(cronData);
      }

      logger.debug("Saved email-campaigns cron task");
      return success();
    } catch (error) {
      logger.error("Error updating email campaigns config", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async run(
    data: EmailCampaignsPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: EmailCampaignsT,
  ): Promise<
    ResponseType<{
      emailsScheduled: number;
      emailsSent: number;
      emailsFailed: number;
      leadsProcessed: number;
    }>
  > {
    const saveResult = await EmailCampaignsRepository.updateConfig(
      data,
      user,
      t,
      logger,
    );
    if (!saveResult.success) {
      return saveResult;
    }

    const { batchSize, maxEmailsPerRun, dryRun } = data;

    await EmailCampaignsRepository.bootstrapPendingLeads(batchSize, t, logger);

    const stagesToProcess = ENABLED_STAGES.toSorted(
      (a, b) => (STAGE_PRIORITIES[a] ?? 999) - (STAGE_PRIORITIES[b] ?? 999),
    );

    const globalResult: EmailCampaignsPostResponseOutput = {
      emailsScheduled: 0,
      emailsSent: 0,
      emailsFailed: 0,
      leadsProcessed: 0,
    };

    for (const stage of stagesToProcess) {
      const remainingQuota = maxEmailsPerRun - globalResult.emailsSent;
      if (remainingQuota <= 0) {
        break;
      }

      const stageResult = await EmailCampaignsRepository.processStage(
        stage,
        { batchSize: Math.min(batchSize, remainingQuota), dryRun },
        t,
        logger,
      );

      if (!stageResult.success) {
        logger.error("Stage processing failed", {
          stage,
          error: stageResult.message,
        });
        break;
      }

      globalResult.emailsScheduled += stageResult.data.emailsScheduled;
      globalResult.emailsSent += stageResult.data.emailsSent;
      globalResult.emailsFailed += stageResult.data.emailsFailed;
      globalResult.leadsProcessed += stageResult.data.leadsProcessed;
    }

    return success({
      emailsScheduled: globalResult.emailsScheduled,
      emailsSent: globalResult.emailsSent,
      emailsFailed: globalResult.emailsFailed,
      leadsProcessed: globalResult.leadsProcessed,
    });
  }

  static async bootstrapPendingLeads(
    batchSize: number,
    t: EmailCampaignsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<number>> {
    try {
      const pendingLeads = await db
        .select({
          id: leads.id,
          email: leads.email,
        })
        .from(leads)
        .where(
          and(
            eq(leads.status, LeadStatus.PENDING),
            isNotNull(leads.email),
            isNull(leads.convertedAt),
          ),
        )
        .limit(batchSize);

      logger.debug(`Bootstrapping ${pendingLeads.length} pending leads`);

      let bootstrapped = 0;

      for (const lead of pendingLeads) {
        try {
          const campaignId =
            await campaignSchedulerService.scheduleInitialCampaign(
              lead.id,
              {},
              logger,
            );

          if (campaignId) {
            await db
              .update(leads)
              .set({
                status: LeadStatus.CAMPAIGN_RUNNING,
                updatedAt: new Date(),
              })
              .where(eq(leads.id, lead.id));

            bootstrapped++;
            logger.debug("Bootstrapped lead into campaign", {
              leadId: lead.id,
              email: lead.email,
              campaignId,
            });
          }
        } catch (error) {
          logger.error("Failed to bootstrap lead into campaign", {
            leadId: lead.id,
            error: parseError(error).message,
          });
        }
      }

      logger.info(
        `Bootstrapped ${bootstrapped}/${pendingLeads.length} pending leads`,
      );
      return success(bootstrapped);
    } catch (error) {
      logger.error("Failed to bootstrap pending leads", {
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async processStage(
    stage: typeof EmailCampaignStageValue,
    options: StageProcessOptions,
    t: EmailCampaignsT,
    logger: EndpointLogger,
  ): Promise<ResponseType<StageProcessResult>> {
    try {
      logger.debug(
        `Processing stage: ${stage} (batch=${options.batchSize}, dryRun=${options.dryRun})`,
      );

      const result: StageProcessResult & {
        errors: Array<{
          leadId: string;
          email: string;
          stage: string;
          error: string;
        }>;
        stageTransitions: Record<string, number>;
      } = {
        emailsScheduled: 0,
        emailsSent: 0,
        emailsFailed: 0,
        leadsProcessed: 0,
        duplicatesSkipped: 0,
        inFlightSkipped: 0,
        errors: [],
        stageTransitions: {},
      };

      const pendingEmails = await campaignSchedulerService.getPendingEmails(
        options.batchSize,
        logger,
        options.campaignIds,
      );

      result.leadsProcessed = pendingEmails.length;

      if (pendingEmails.length === 0) {
        logger.debug(`No pending emails for stage: ${stage}`);
        return success(result);
      }

      const readerGroupOf = pendingEmails.some(
        ({ campaignType }) => campaignType === CampaignType.NEWSLETTER,
      )
        ? await loadReaderGroups()
        : null;

      for (const campaign of pendingEmails) {
        // Send-log claim for this row: set once claimed, so a failure before
        // SMTP releases it and a crash after SMTP keeps the address blocked.
        let claim: {
          journeyVariant: string;
          stage: typeof EmailCampaignStageValue;
          email: string;
        } | null = null;
        let handedToSmtp = false;
        try {
          logger.info("campaign.process.start", {
            campaignId: campaign.id,
            leadId: campaign.leadId,
            email: campaign.lead.email,
            journeyVariant: campaign.journeyVariant,
            stage: campaign.stage,
            dryRun: options.dryRun,
          });

          if (options.dryRun) {
            logger.debug("Dry run - would send email", {
              campaignId: campaign.id,
              leadId: campaign.leadId,
              email: campaign.lead.email,
              stage: campaign.stage,
              journeyVariant: campaign.journeyVariant,
            });
            result.emailsScheduled++;
            continue;
          }

          const [fullLead] = await db
            .select()
            .from(leads)
            .where(eq(leads.id, campaign.leadId))
            .limit(1);

          if (!fullLead) {
            logger.error("campaign.process.lead_not_found", {
              campaignId: campaign.id,
              leadId: campaign.leadId,
            });
            result.emailsFailed++;
            result.errors.push({
              leadId: campaign.leadId,
              email: campaign.lead.email,
              stage: campaign.stage,
              error: "Lead not found",
            });
            continue;
          }

          // Use resolved email from getPendingEmails (joins users table for converted leads)
          const editionId = campaign.metadata.newsletterEditionId;
          const fixedAddress = campaign.metadata.newsletterRecipient;
          const resolvedEmail =
            typeof fixedAddress === "string"
              ? fixedAddress
              : (fullLead.email ?? campaign.lead.email);
          if (!resolvedEmail) {
            result.emailsFailed++;
            result.errors.push({
              leadId: campaign.leadId,
              email: campaign.lead.email,
              stage: campaign.stage,
              error: "Lead has no email",
            });
            continue;
          }

          if (
            MARKETING_CAMPAIGN_TYPES.some(
              (type) => type === campaign.campaignType,
            ) &&
            (isNeverContactAddress(resolvedEmail) ||
              (await hasRecipientDeliveryFailure(resolvedEmail)))
          ) {
            await campaignSchedulerService.haltCampaign(
              campaign.leadId,
              logger,
              {
                campaignType: campaign.campaignType,
                reason: "recipient_delivery_failed",
              },
            );
            continue;
          }

          // Send-time consent gate: a newsletter row is only mailed if its
          // recipient is in the consented audience right now (verified +
          // opted in, never unsubscribed/bounced). Rows enqueued under an
          // older gate, or whose recipient opted out since, are cancelled.
          const newsletterRecipient =
            campaign.campaignType === CampaignType.NEWSLETTER
              ? await campaignSchedulerService.getConsentedNewsletterRecipient(
                  resolvedEmail,
                )
              : null;
          if (
            campaign.campaignType === CampaignType.NEWSLETTER &&
            !newsletterRecipient
          ) {
            await campaignSchedulerService.haltCampaign(
              campaign.leadId,
              logger,
              {
                campaignType: CampaignType.NEWSLETTER,
                reason: "consent_gate:not_in_audience",
              },
            );
            logger.info("campaign.process.consent_gate_skip", {
              campaignId: campaign.id,
              leadId: campaign.leadId,
              journeyVariant: campaign.journeyVariant,
            });
            continue;
          }

          const readerGroup = newsletterRecipient
            ? readerGroupOf?.(newsletterRecipient.key)
            : undefined;
          if (newsletterRecipient && !readerGroup) {
            await campaignSchedulerService.haltCampaign(
              campaign.leadId,
              logger,
              {
                campaignType: CampaignType.NEWSLETTER,
                reason: "newsletter:blocked_or_disputed",
              },
            );
            continue;
          }

          // A newsletter goes out in the recipient's ONE resolved locale
          // (account > subscription > lead), never in whichever lead row
          // this campaign row points at.
          const leadLocale =
            newsletterRecipient?.locale ??
            getLocaleFromLanguageAndCountry(
              fullLead.language,
              fullLead.country,
            );
          const { t: configLocalT } =
            configScopedTranslation.scopedT(leadLocale);

          const leadWithEmail: LeadWithEmailType = {
            ...fullLead,
            email: resolvedEmail,
            linkedLeadsCount: 0,
            hasLinkedUser: false,
          };

          // Look up journey variant for sender/company branding
          const [variantRow] = await db
            .select({
              senderName: emailJourneyVariants.senderName,
              companyName: emailJourneyVariants.companyName,
              companyEmail: emailJourneyVariants.companyEmail,
            })
            .from(emailJourneyVariants)
            .where(eq(emailJourneyVariants.variantKey, campaign.journeyVariant))
            .limit(1);

          // Look up the messenger account configured for this journey variant to get custom email domain
          const [accountRow] = await db
            .select({ emailDomain: messengerAccounts.emailDomain })
            .from(messengerAccounts)
            .where(
              sql`${messengerAccounts.emailJourneyVariants} @> ${JSON.stringify([campaign.journeyVariant])}`,
            )
            .limit(1);

          const variantSenderName =
            (editionId ? null : variantRow?.senderName) ??
            configLocalT("appName");
          const variantCompanyName =
            variantRow?.companyName ?? configLocalT("appName");
          const variantCompanyEmail =
            variantRow?.companyEmail ??
            contactClientRepository.getSupportEmail(leadLocale);
          const emailBaseUrl =
            accountRow?.emailDomain ?? coreEnv.NEXT_PUBLIC_APP_URL;
          const unsubscribeUrl = emailService.generateUnsubscribeUrl(
            emailBaseUrl,
            resolvedEmail,
            leadLocale,
          );

          const edition =
            typeof editionId === "string"
              ? (
                  await db
                    .select({ content: newsletterCampaigns.content })
                    .from(newsletterCampaigns)
                    .where(eq(newsletterCampaigns.id, editionId))
                    .limit(1)
                )[0]
              : undefined;
          if (editionId && !edition) {
            await campaignSchedulerService.scheduleRetry(
              campaign.id,
              campaign.retryCount,
              "Newsletter edition missing",
              logger,
            );
            logger.error("campaign.process.newsletter_edition_missing", {
              campaignId: campaign.id,
            });
            result.emailsFailed++;
            continue;
          }
          const written = edition
            ? readNewsletterText(campaign.subject, edition.content)
            : undefined;
          const version =
            written?.ok && readerGroup
              ? versionFor(
                  written.versions,
                  getLanguageFromLocale(leadLocale),
                  readerGroup,
                )
              : undefined;
          if (edition && !version) {
            // The reader changed the language since the release. Nobody gets
            // a newsletter in a language they did not choose.
            await db
              .update(emailCampaigns)
              .set({
                status: MessageStatus.FAILED,
                error: "newsletter:no_text_for_reader",
                updatedAt: new Date(),
              })
              .where(
                and(
                  eq(emailCampaigns.id, campaign.id),
                  eq(emailCampaigns.status, MessageStatus.PENDING),
                ),
              );
            continue;
          }
          const rendered = await emailRendererService.renderEmail(
            leadWithEmail,
            campaign.journeyVariant,
            campaign.stage,
            {
              locale: leadLocale,
              companyName: variantCompanyName,
              companyEmail: variantCompanyEmail,
              campaignId: campaign.id,
              unsubscribeUrl,
              trackingUrl: emailBaseUrl,
              baseUrl: emailBaseUrl,
              writtenNewsletter: version,
            },
            logger,
          );

          if (!rendered) {
            result.emailsFailed++;
            result.errors.push({
              leadId: campaign.leadId,
              email: campaign.lead.email,
              stage: campaign.stage,
              error: "Template rendering failed",
            });
            continue;
          }

          const html = await render(rendered.jsx);
          // Always ship a text/plain part: HTML-only bulk mail scores worse.
          const text =
            rendered.text ?? (await render(rendered.jsx, { plainText: true }));

          // At-most-once per (journey, stage, address): claim before SMTP.
          // Loses when this address already got this mail via another row,
          // lead, locale, rerun, retry or a concurrent dispatcher.
          const sendScope =
            typeof editionId === "string"
              ? `${campaign.journeyVariant}:${editionId}`
              : campaign.journeyVariant;
          const claimResult = await campaignSchedulerService.claimSend(
            {
              journeyVariant: sendScope,
              stage: campaign.stage,
              email: resolvedEmail,
              campaignId: campaign.id,
              leadId: campaign.leadId,
              locale: leadLocale,
            },
            logger,
          );
          if (claimResult === "in_flight") {
            result.inFlightSkipped++;
            continue;
          }
          if (claimResult !== "claimed") {
            await db
              .update(emailCampaigns)
              .set({
                status: MessageStatus.FAILED,
                error:
                  claimResult === "stale"
                    ? "send_log:outcome_unknown"
                    : "duplicate:already_sent",
                updatedAt: new Date(),
              })
              .where(
                and(
                  eq(emailCampaigns.id, campaign.id),
                  eq(emailCampaigns.status, MessageStatus.PENDING),
                ),
              );
            result.duplicatesSkipped++;
            logger.info("campaign.process.duplicate_skip", {
              campaignId: campaign.id,
              leadId: campaign.leadId,
              journeyVariant: campaign.journeyVariant,
              stage: campaign.stage,
            });
            continue;
          }
          claim = {
            journeyVariant: sendScope,
            stage: campaign.stage,
            email: resolvedEmail,
          };

          const smtpT = smtpScopedTranslation.scopedT(leadLocale).t;
          handedToSmtp = true;
          const sendResult = await SmtpSendingRepository.sendEmail(
            {
              to: resolvedEmail,
              toName: campaign.lead.businessName || undefined,
              subject: rendered.subject,
              html,
              text,
              senderName: variantSenderName,
              replyTo: contactClientRepository.getSupportEmail(leadLocale),
              // Marketing mail: adds RFC 8058 one-click List-Unsubscribe headers.
              unsubscribeUrl,
              // Written newsletters take turns on every newsletter account:
              // one account alone may allow fewer mails an hour than the job.
              selectionCriteria: edition
                ? {
                    campaignType: campaign.campaignType,
                    emailJourneyVariant: null,
                    emailCampaignStage: null,
                  }
                : {
                    campaignType: campaign.campaignType,
                    emailJourneyVariant: campaign.journeyVariant,
                    emailCampaignStage: campaign.stage,
                    ...getLanguageAndCountryFromLocale(leadLocale),
                  },
              leadId: campaign.leadId,
              campaignId: campaign.id,
              // Recorded before the hand-over: a crash or the second server
              // cannot mail it again, and a bounce finds its mail.
              ...(typeof editionId === "string" && {
                onceKey: `${sendScope}:${newsletterRecipient?.key}`,
                templateId: newsletterMailTemplate(editionId),
              }),
            },
            logger,
            smtpT,
          );

          if (!sendResult.success) {
            const errorMsg = sendResult.message ?? "Unknown send error";
            // SMTP refused it: the address did not get the mail, so a retry
            // may claim it again.
            await campaignSchedulerService.settleSendClaim(claim, {
              sent: false,
              error: errorMsg,
            });
            if (SmtpRepository.isDeferredFailure(sendResult)) {
              // Nobody got it and nothing is wrong with it: the row stays
              // pending for the next run and keeps its retries.
              continue;
            }
            const retried = await campaignSchedulerService.scheduleRetry(
              campaign.id,
              campaign.retryCount,
              errorMsg,
              logger,
            );
            result.emailsFailed++;
            result.errors.push({
              leadId: campaign.leadId,
              email: campaign.lead.email,
              stage: campaign.stage,
              error: retried
                ? `Send failed, retry ${campaign.retryCount + 1} scheduled: ${errorMsg}`
                : `Send failed, max retries exceeded: ${errorMsg}`,
            });
            logger.error("Failed to send campaign email", {
              campaignId: campaign.id,
              leadId: campaign.leadId,
              retryCount: campaign.retryCount,
              retried,
              error: errorMsg,
            });
            continue;
          }

          await campaignSchedulerService.settleSendClaim(claim, { sent: true });
          if (readerGroup) {
            // Which text a reader got, for the figures: the group moves on.
            await db
              .update(emailCampaigns)
              .set({
                metadata: {
                  ...campaign.metadata,
                  newsletterReaderGroup: readerGroup,
                },
              })
              .where(eq(emailCampaigns.id, campaign.id));
          }
          await campaignSchedulerService.markEmailAsSent(
            campaign.id,
            logger,
            EmailProvider.SMTP,
            sendResult.data?.messageId ?? null,
            sendResult.data?.accountId ?? null,
          );

          result.emailsSent++;
          result.stageTransitions[campaign.stage] =
            (result.stageTransitions[campaign.stage] ?? 0) + 1;
        } catch (error) {
          const errorMsg = parseError(error).message;
          // Release the claim only if the mail never reached SMTP. After the
          // hand-off the outcome is unknown: keep the address blocked.
          if (claim && !handedToSmtp) {
            await campaignSchedulerService.settleSendClaim(claim, {
              sent: false,
              error: errorMsg,
            });
          }
          await campaignSchedulerService.scheduleRetry(
            campaign.id,
            campaign.retryCount,
            errorMsg,
            logger,
          );
          result.emailsFailed++;
          result.errors.push({
            leadId: campaign.leadId,
            email: campaign.lead.email,
            stage: campaign.stage,
            error: errorMsg,
          });
          logger.error("Failed to process campaign email", {
            campaignId: campaign.id,
            leadId: campaign.leadId,
            retryCount: campaign.retryCount,
            error: errorMsg,
          });
        }
      }

      logger.debug(
        `Stage ${stage} done: ${result.emailsSent} sent, ${result.emailsFailed} failed, ${result.leadsProcessed} processed`,
      );

      return success(result);
    } catch (error) {
      logger.error("Failed to process stage", {
        stage,
        error: parseError(error).message,
      });
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
