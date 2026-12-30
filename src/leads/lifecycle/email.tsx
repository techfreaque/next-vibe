/**
 * Lifecycle journey emails in the email template registry, so the email
 * preview tooling (messenger/preview) can render every step in every locale.
 *
 * Sending never goes through these definitions: the lifecycle engine renders
 * with renderLifecycleEmail (emails.tsx) and its own transport. `render`
 * therefore always skips.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { z } from "zod";

import type { EmailTemplateDefinition } from "@/messenger/registry/template";
import { getPricingParams } from "@/products/repository-client";

import { buildCopyContext, getLifecycleCopy, LifecycleEmail } from "./emails";
import type { LifecycleTemplateValue } from "./enum";
import { LifecycleTemplate } from "./enum";
import { scopedTranslation } from "./i18n";
import type runDefinition from "./run/definition";
import type {
  LifecycleRunPostRequestOutput,
  LifecycleRunPostResponseOutput,
} from "./run/definition";

const lifecyclePreviewPropsSchema = z.object({
  name: z.string().optional(),
  modelCount: z.coerce.number().int().min(0),
  mainstreamCount: z.coerce.number().int().min(0),
  openCount: z.coerce.number().int().min(0),
  uncensoredCount: z.coerce.number().int().min(0),
});
type LifecyclePreviewProps = z.infer<typeof lifecyclePreviewPropsSchema>;

type LifecycleEmailTemplate = EmailTemplateDefinition<
  LifecyclePreviewProps,
  typeof scopedTranslation,
  LifecycleRunPostRequestOutput,
  LifecycleRunPostResponseOutput,
  never,
  typeof runDefinition.POST.allowedRoles
>;

const DAY_MS = 86_400_000;

/** Stand-in for the engine's per-recipient context. */
function previewContext(
  locale: CountryLanguage,
): ReturnType<typeof buildCopyContext> {
  return buildCopyContext({
    locale,
    now: new Date(),
    newsSince: null,
    currentIds: null,
    mayOfferPlan: true,
    graceEndsAt: new Date(Date.now() + 7 * DAY_MS),
    plan: {
      endsAt: new Date(Date.now() + 3 * DAY_MS),
      cancelledEarly: false,
      paidOnce: false,
      monthlyPrice: getPricingParams(locale).planPriceMin,
    },
  });
}

type PreviewBlock =
  | "signupFirst"
  | "signupSecond"
  | "signupLast"
  | "outOfCredits"
  | "freeRegular"
  | "whatsNew"
  | "winBack"
  | "paymentFailed"
  | "customerFirstWeek"
  | "customerBuildNext"
  | "planCancelled"
  | "planEndsSoon"
  | "planEndedNews"
  | "planEndedLast"
  | "inviteSignup"
  | "inviteReminder";

/** Preview entry of one mail, named and described by its own texts. */
function lifecycleTemplate(
  template: typeof LifecycleTemplateValue,
  id: string,
  copy: PreviewBlock,
): LifecycleEmailTemplate {
  return {
    scopedTranslation,
    meta: {
      id,
      name: template,
      description: `emails.${copy}.preview`,
      defaultSubject: `emails.${copy}.subject`,
      version: "3.0.0",
      category: "emailTemplates.category",
      path: "/leads/lifecycle/email.tsx",
      previewFields: {
        name: {
          type: "text",
          label: "emailTemplates.preview.name.label",
          description: "emailTemplates.preview.name.description",
          defaultValue: "Alex",
        },
      },
    },
    schema: lifecyclePreviewPropsSchema,
    component: ({ props, locale, recipientEmail, tracking }) => (
      <LifecycleEmail
        template={template}
        locale={locale}
        recipientEmail={recipientEmail}
        name={props.name ?? null}
        counts={props}
        context={previewContext(locale)}
        tracking={tracking}
      />
    ),
    subject: ({ props, locale }) =>
      getLifecycleCopy(template, locale, props, previewContext(locale)).subject,
    // Preview stand-ins; real sends use the live model catalog.
    exampleProps: {
      name: "Alex",
      modelCount: 90,
      mainstreamCount: 50,
      openCount: 25,
      uncensoredCount: 15,
    },
    render: () =>
      success({
        skip: true as const,
        reason: "lifecycle emails are sent by the lifecycle engine",
      }),
  };
}

export const lifecycleSignupFirstEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.SIGNUP_FIRST,
  "lifecycle-signup-first",
  "signupFirst",
);

export const lifecycleSignupSecondEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.SIGNUP_SECOND,
  "lifecycle-signup-second",
  "signupSecond",
);

export const lifecycleSignupLastEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.SIGNUP_LAST,
  "lifecycle-signup-last",
  "signupLast",
);

export const lifecycleOutOfCreditsEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.OUT_OF_CREDITS,
  "lifecycle-out-of-credits",
  "outOfCredits",
);

export const lifecycleFreeRegularEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.FREE_REGULAR,
  "lifecycle-free-regular",
  "freeRegular",
);

export const lifecycleWhatsNewEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.WHATS_NEW,
  "lifecycle-whats-new",
  "whatsNew",
);

export const lifecycleWinBackEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.WIN_BACK,
  "lifecycle-win-back",
  "winBack",
);

export const lifecyclePaymentFailedEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.PAYMENT_FAILED,
  "lifecycle-payment-failed",
  "paymentFailed",
);

export const lifecycleCustomerFirstWeekEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.CUSTOMER_FIRST_WEEK,
  "lifecycle-customer-first-week",
  "customerFirstWeek",
);

export const lifecycleCustomerBuildNextEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.CUSTOMER_BUILD_NEXT,
  "lifecycle-customer-build-next",
  "customerBuildNext",
);

export const lifecyclePlanCancelledEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.PLAN_CANCELLED,
  "lifecycle-plan-cancelled",
  "planCancelled",
);

export const lifecyclePlanEndsSoonEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.PLAN_ENDS_SOON,
  "lifecycle-plan-ends-soon",
  "planEndsSoon",
);

export const lifecyclePlanEndedNewsEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.PLAN_ENDED_NEWS,
  "lifecycle-plan-ended-news",
  "planEndedNews",
);

export const lifecyclePlanEndedLastEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.PLAN_ENDED_LAST,
  "lifecycle-plan-ended-last",
  "planEndedLast",
);

export const lifecycleInviteSignupEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.INVITE_SIGNUP,
  "lifecycle-invite-signup",
  "inviteSignup",
);

export const lifecycleInviteReminderEmailTemplate = lifecycleTemplate(
  LifecycleTemplate.INVITE_REMINDER,
  "lifecycle-invite-reminder",
  "inviteReminder",
);
