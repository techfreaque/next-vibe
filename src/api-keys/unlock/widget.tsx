/**
 * API unlock widgets (web, native, CLI, MCP, AI share them):
 *  - status: why /v1 is limited, usage across the window, when it unlocks on its
 *    own, the newest ID check or appeal, and the button to start one (or
 *    "coming soon" while ID checks are switched off, or the appeal after a
 *    rejection);
 *  - submit: the ID check form with the choice of Thea (AI) or a person and
 *    a plain account of what happens to the photo on that path, then the
 *    "sent" confirmation.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { Li } from "next-vibe/ui/components/li";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Progress } from "next-vibe/ui/components/progress";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { Ul } from "next-vibe/ui/components/ul";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useMemo } from "react";

import { formatCreditAmount } from "@/products/credit-money";

import { API_ID_CHECK_PRIVACY_PATH } from "./consent";
import {
  API_UNLOCK_CODE_EXAMPLE,
  API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
} from "./constants";
import definition from "./definition";
import {
  ApiUnlockHold,
  ApiUnlockSource,
  ApiVerificationKind,
  ApiVerificationReviewer,
  ApiVerificationStatus,
} from "./enum";
import { scopedTranslation } from "./i18n";
import type { ApiUnlockStatus } from "./schema";

function formatDate(value: string | Date, locale: string): string {
  return new Date(value).toLocaleString(stableIntlLocale(locale), {
    // dateStyle/timeStyle cannot be combined with timeZoneName; the zone
    // makes the automatic unlock time exact for every reader.
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

/**
 * The one-time code for the selfie, with how to show it. Used on the status
 * card, the ID check form and the appeal form.
 */
export function SelfieCodeHint({
  code,
  expiresAt,
}: {
  code: string;
  expiresAt: string | Date | null;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      data-testid="api-unlock-selfie-code"
      className="flex flex-col gap-1.5 rounded-lg border bg-card p-3"
    >
      <Span className="text-sm">
        {t("status.widget.code")}{" "}
        <Span className="font-mono text-base font-semibold tracking-wider">
          {code}
        </Span>
      </Span>
      <P className="m-0 text-xs text-muted-foreground">
        {t("status.widget.codeHow", { example: API_UNLOCK_CODE_EXAMPLE })}
      </P>
      {expiresAt && (
        <P className="m-0 text-xs text-muted-foreground">
          {t("status.widget.codeExpires", {
            date: formatDate(expiresAt, locale),
          })}
        </P>
      )}
    </Div>
  );
}

function UnlockedStatus({ status }: { status: ApiUnlockStatus }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const line =
    status.source === ApiUnlockSource.WAITING_PERIOD
      ? t("status.widget.source.waitingPeriod", { days: status.waitDays })
      : status.source === ApiUnlockSource.VERIFIED
        ? status.verification?.kind === ApiVerificationKind.APPEAL
          ? t("status.widget.source.appeal")
          : t("status.widget.source.verified")
        : status.source === ApiUnlockSource.ADMIN
          ? t("status.widget.source.admin")
          : t("status.widget.source.noCardPayment");
  return (
    <Div
      data-testid="api-unlock-unlocked"
      className="flex items-start gap-3 rounded-xl border bg-card p-4"
    >
      <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-success" />
      <Div className="flex flex-col gap-1">
        <Span className="text-sm font-semibold">
          {t("status.widget.unlockedTitle")}
        </Span>
        <P className="m-0 text-sm text-muted-foreground">{line}</P>
      </Div>
    </Div>
  );
}

function LockedStatus({ status }: { status: ApiUnlockStatus }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const verification = status.verification;
  const appeal = verification?.kind === ApiVerificationKind.APPEAL;
  const pending = verification?.status === ApiVerificationStatus.PENDING;
  const rejected = verification?.status === ApiVerificationStatus.REJECTED;
  const paymentRiskHold = status.hold === ApiUnlockHold.PAYMENT_RISK;
  const rejectedHold =
    status.hold === ApiUnlockHold.REJECTED_CHECK ||
    rejected ||
    status.appealAllowed ||
    status.appealAvailableAt !== null;
  // A plain waiting period: no elevated risk, no rejection. It unlocks on
  // its own, so the ID check is offered as optional and its code and photo
  // notes stay in the form (T-152: the card read as a required ID check).
  const waitingPeriod =
    !paymentRiskHold && !rejectedHold && status.unlocksAt !== null;
  const cap = formatCreditAmount(status.windowCreditLimit, locale);
  const spent = Math.min(status.windowCreditsUsed, status.windowCreditLimit);
  const usedInWindow = t("status.widget.usedInWindow", {
    spent: formatCreditAmount(spent, locale),
    cap,
  });

  // Countdown to the automatic unlock: whole days, hours on the last day.
  const remainingLabel = (hours: number): string =>
    hours > 24
      ? t("status.widget.remainingDays", { count: Math.ceil(hours / 24) })
      : t("status.widget.remainingHours", { count: hours });

  const openSubmit = (): void => {
    void (async (): Promise<void> => {
      const unlockDefinition = await import("./definition");
      navigation.push(unlockDefinition.default.POST);
    })();
  };

  const openAppeal = (): void => {
    void (async (): Promise<void> => {
      const appealDefinition = await import("./appeal/definition");
      navigation.push(appealDefinition.default.POST, {
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const unlockLine = status.unlocksAt
    ? t("status.widget.unlocksAt", {
        remaining: remainingLabel(status.unlocksInHours ?? 1),
        date: formatDate(status.unlocksAt, locale),
      })
    : rejectedHold
      ? t("status.widget.rejectedHold")
      : t("status.widget.afterRefund", { days: status.waitDays });

  return (
    <Div
      data-testid="api-unlock-locked"
      className="flex flex-col gap-3 rounded-xl border border-warning/40 bg-warning/5 p-4"
    >
      <Div className="flex items-center gap-2">
        <Shield className="h-5 w-5 shrink-0 text-warning" />
        <Span className="text-sm font-semibold">
          {paymentRiskHold
            ? t("status.widget.lockedTitle")
            : waitingPeriod && status.unlocksAt
              ? t("status.widget.waitingTitle", {
                  date: formatDate(status.unlocksAt, locale),
                })
              : t("status.widget.lockedTitle")}
        </Span>
      </Div>
      {paymentRiskHold ? (
        <Div className="flex flex-col gap-1">
          <P className="m-0 text-sm text-muted-foreground">
            {t("status.widget.paymentRiskWhy")}
          </P>
          {status.trustedCreditsLeft > 0 && (
            <P className="m-0 text-sm text-muted-foreground">
              {t("status.widget.cryptoCredits", {
                credits: formatCreditAmount(status.trustedCreditsLeft, locale),
              })}
            </P>
          )}
        </Div>
      ) : (
        <>
          <P className="m-0 text-sm text-muted-foreground">
            {status.idCheckEnabled
              ? t("status.widget.why", { days: status.waitDays })
              : t("status.widget.whyNoId", { days: status.waitDays })}
          </P>
          <P className="m-0 text-sm">{t("status.widget.meanwhile", { cap })}</P>
          <Div className="flex flex-col gap-1">
            <Span className="text-xs text-muted-foreground">
              {usedInWindow}
            </Span>
            <Progress
              value={
                status.windowCreditLimit > 0
                  ? (spent / status.windowCreditLimit) * 100
                  : 100
              }
              className="h-1.5 max-w-xs"
              aria-label={usedInWindow}
            />
          </Div>
          {status.trustedCreditsLeft > 0 && (
            <P className="m-0 text-sm text-muted-foreground">
              {t("status.widget.trusted", {
                credits: formatCreditAmount(status.trustedCreditsLeft, locale),
              })}
            </P>
          )}
          <P className="m-0 text-sm font-medium">{unlockLine}</P>
        </>
      )}
      {status.idCheckEnabled && !rejectedHold && !pending && (
        <P
          data-testid={
            waitingPeriod ? "api-unlock-id-optional" : "api-unlock-privacy"
          }
          className="m-0 text-sm text-muted-foreground"
        >
          {waitingPeriod
            ? t("status.widget.idCheckOptional")
            : t("status.widget.reviewPrivacy")}
        </P>
      )}
      {pending && verification && (
        <P
          data-testid="api-unlock-pending"
          className="m-0 text-sm text-muted-foreground"
        >
          {appeal
            ? t("status.widget.appealPending", {
                date: formatDate(verification.submittedAt, locale),
              })
            : verification.reviewer === ApiVerificationReviewer.PERSON
              ? t("status.widget.pendingPerson", {
                  date: formatDate(verification.submittedAt, locale),
                  hours: API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
                })
              : t("status.widget.pending", {
                  date: formatDate(verification.submittedAt, locale),
                })}
        </P>
      )}
      {rejected && verification && (
        <P
          data-testid="api-unlock-rejected"
          className="m-0 text-sm text-destructive"
        >
          {appeal
            ? verification.rejectReason
              ? t("status.widget.appealRejectedReason", {
                  reason: t(verification.rejectReason),
                })
              : t("status.widget.appealRejected")
            : t("status.widget.rejected", {
                reason: verification.rejectReason
                  ? t(verification.rejectReason)
                  : t("enums.rejectReason.other"),
              })}
        </P>
      )}
      {status.selfieCode && !waitingPeriod && (
        <SelfieCodeHint
          code={status.selfieCode}
          expiresAt={status.selfieCodeExpiresAt}
        />
      )}
      {rejectedHold && status.appealAllowed && (
        <Div className="flex flex-col gap-2">
          <P className="m-0 text-sm">{t("status.widget.appealHint")}</P>
          <Button
            type="button"
            className="h-11 self-start"
            data-testid="api-unlock-appeal"
            onClick={openAppeal}
          >
            {t("status.widget.appealCta")}
          </Button>
        </Div>
      )}
      {rejectedHold && !pending && status.appealAvailableAt && (
        <P
          data-testid="api-unlock-appeal-later"
          className="m-0 text-sm text-muted-foreground"
        >
          {t("status.widget.appealLater", {
            date: formatDate(status.appealAvailableAt, locale),
          })}
        </P>
      )}
      {!rejectedHold &&
        !pending &&
        (status.idCheckEnabled ? (
          <Button
            type="button"
            className="h-11 self-start"
            data-testid="api-unlock-verify"
            onClick={openSubmit}
          >
            {paymentRiskHold
              ? t("status.widget.paymentRiskVerify")
              : t("status.widget.verifyCta")}
          </Button>
        ) : paymentRiskHold ? (
          <Link
            href={`/${locale}/user/support`}
            className="self-start text-sm font-medium text-primary underline"
          >
            {t("status.widget.paymentRiskSupport")}
          </Link>
        ) : (
          <P
            data-testid="api-unlock-id-soon"
            className="m-0 text-sm text-muted-foreground"
          >
            {t("status.widget.idCheckSoon")}
          </P>
        ))}
    </Div>
  );
}

export function ApiUnlockStatusWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  if (!data) {
    return <LoadingBlock message={t("status.widget.loading")} />;
  }
  return (
    <WidgetShell className="gap-3">
      {data.status.unlocked ? (
        <UnlockedStatus status={data.status} />
      ) : (
        <LockedStatus status={data.status} />
      )}
    </WidgetShell>
  );
}

interface SubmitWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function ApiUnlockSubmitWidget({
  field,
}: SubmitWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const emptyField = useMemo(() => ({}), []);
  const form = useWidgetForm<typeof definition.POST>();
  const person = form?.watch("reviewer") === ApiVerificationReviewer.PERSON;
  // On a person's review the face-comparison consent names a person.
  const biometricConsentField = useMemo(
    () =>
      person
        ? {
            ...children.biometricConsent,
            label: "submit.fields.biometricConsent.personLabel" as const,
          }
        : children.biometricConsent,
    [person, children.biometricConsent],
  );
  // The selfie must show the current one-time code from the status.
  const status = useEndpoint(
    { GET: definition.GET },
    { read: { queryOptions: { enabled: !data?.verificationId } } },
    logger,
    user,
  ).read.data?.status;

  if (data?.verificationId) {
    return (
      <WidgetShell className="gap-3">
        <Div
          data-testid="api-unlock-sent"
          className="flex items-start gap-3 rounded-xl border bg-card p-4"
        >
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <P className="m-0 text-sm">
            {person
              ? t("submit.donePerson", {
                  hours: API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
                })
              : t("submit.done")}
          </P>
        </Div>
        <NavigateButtonWidget field={children.backButton} />
      </WidgetShell>
    );
  }

  return (
    <WidgetShell className="gap-4">
      <Div className="flex flex-row gap-2">
        <NavigateButtonWidget field={children.backButton} />
        <SubmitButtonWidget<typeof definition.POST>
          field={children.submitButton}
        />
      </Div>

      <P className="m-0 text-sm">{t("submit.intro")}</P>

      <SelectFieldWidget fieldName="reviewer" field={children.reviewer} />
      <P
        data-testid="api-unlock-person-timing"
        className="m-0 text-xs text-muted-foreground"
      >
        {t("submit.personTiming", {
          hours: API_UNLOCK_PERSON_REVIEW_MAX_HOURS,
        })}
      </P>

      <Div className="flex flex-col gap-1.5 rounded-lg border bg-muted/30 p-3">
        <Span className="text-sm font-medium">{t("submit.privacy.title")}</Span>
        {person ? (
          <Ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
            <Li>{t("submit.privacy.personReview")}</Li>
            <Li>{t("submit.privacy.personNoAi")}</Li>
            <Li>{t("submit.privacy.personDeletion")}</Li>
            <Li>{t("submit.privacy.redact")}</Li>
          </Ul>
        ) : (
          <Ul className="list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
            <Li>{t("submit.privacy.aiReview")}</Li>
            <Li>{t("submit.privacy.provider")}</Li>
            <Li>{t("submit.privacy.human")}</Li>
            <Li>{t("submit.privacy.noStorage")}</Li>
            <Li>{t("submit.privacy.deletion")}</Li>
            <Li>{t("submit.privacy.redact")}</Li>
          </Ul>
        )}
      </Div>

      <FormAlertWidget field={emptyField} />

      <SelectFieldWidget
        fieldName="documentType"
        field={children.documentType}
      />
      <FileFieldWidget fieldName="document" field={children.document} />
      {status?.selfieCode && (
        <SelfieCodeHint
          code={status.selfieCode}
          expiresAt={status.selfieCodeExpiresAt}
        />
      )}
      <FileFieldWidget fieldName="selfie" field={children.selfie} />
      {!person && (
        <BooleanFieldWidget fieldName="consent" field={children.consent} />
      )}
      <BooleanFieldWidget
        fieldName="biometricConsent"
        field={biometricConsentField}
      />
      <P className="m-0 text-xs text-muted-foreground">
        {t("submit.privacy.linkPrefix")}{" "}
        <Link
          href={`/${locale}/${API_ID_CHECK_PRIVACY_PATH}`}
          className="underline hover:text-foreground"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("submit.privacy.link")}
        </Link>
      </P>
    </WidgetShell>
  );
}
