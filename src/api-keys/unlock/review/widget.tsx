/**
 * Admin review widgets for API unlock ID checks:
 *  - list: pending checks and appeals (with the user's message) and the
 *    duplicate-file signal, one-click
 *    approve / reject (opens the decision form prefilled); checks the user
 *    sent to a person open their photos first;
 *  - decide: the decision form, then whether the review mail with the
 *    images is gone from the mailbox.
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { isCliPlatform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { CheckCircle } from "next-vibe/ui/components/icons/CheckCircle";
import { Shield } from "next-vibe/ui/components/icons/Shield";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useMemo } from "react";

import { AlertKind } from "@/messenger/alert-cases/enum";
import { OpenAlertCases } from "@/messenger/alert-cases/open-cases";

import {
  ApiVerificationDecision,
  type ApiVerificationDecisionValue,
  ApiVerificationKind,
  ApiVerificationRejectReason,
  ApiVerificationReviewer,
} from "../enum";
import type definition from "./definition";

export function ApiUnlockReviewListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const cli = isCliPlatform(useWidgetPlatform());
  const navigation = useWidgetNavigation();

  const open =
    (
      id: string,
      decision: typeof ApiVerificationDecisionValue,
      appeal: boolean,
    ) =>
    (): void => {
      void (async (): Promise<void> => {
        const reviewDefinition = await import("./definition");
        navigation.push(reviewDefinition.default.POST, {
          data: {
            verificationId: id,
            decision,
            // ID check rejections need a reason; appeals may go without.
            ...(decision === ApiVerificationDecision.REJECT && !appeal
              ? { rejectReason: ApiVerificationRejectReason.NAME_MISMATCH }
              : {}),
          },
          popNavigationOnSuccess: 1,
        });
      })();
    };

  const openPhotos = (id: string) => (): void => {
    void (async (): Promise<void> => {
      const filesDefinition = await import("./files/definition");
      navigation.push(filesDefinition.default.GET, {
        data: { verificationId: id },
      });
    })();
  };

  if (!data) {
    return <LoadingBlock />;
  }
  return (
    <WidgetShell className="gap-3">
      <WidgetHeader title={t("review.list.title")} />
      <OpenAlertCases kinds={[AlertKind.API_ACCESS]} />
      {data.pending.length === 0 ? (
        <EmptyBlock icon={<Shield />} title={t("review.list.widget.empty")} />
      ) : (
        <Div className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border bg-card">
          {data.pending.map((item) => {
            const appeal = item.kind === ApiVerificationKind.APPEAL;
            const person = item.reviewer === ApiVerificationReviewer.PERSON;
            const parts = [
              item.email,
              ...(cli ? [item.id] : []),
              t("review.list.widget.cardHolderNames", {
                names:
                  item.cardHolderNames.join(", ") ||
                  t("review.files.widget.unavailable"),
              }),
              item.documentType
                ? t(item.documentType)
                : t("review.list.widget.noDocument"),
              t("review.list.widget.submitted", {
                date: new Date(item.submittedAt).toLocaleString(
                  stableIntlLocale(locale),
                ),
              }),
              ...(item.hasSelfie ? [t("review.list.widget.selfie")] : []),
              ...(item.selfieCode
                ? [t("review.list.widget.code", { code: item.selfieCode })]
                : []),
            ];
            return (
              <Div key={item.id} className="flex flex-col">
                <ListItem
                  title={item.accountName || item.email}
                  subtitle={parts.join(" · ")}
                  badges={
                    <Div className="flex flex-wrap gap-1">
                      {person && (
                        <StatusPill
                          status="person"
                          variant="info"
                          label={t("review.list.widget.person")}
                        />
                      )}
                      {appeal && (
                        <StatusPill
                          status="appeal"
                          variant="warning"
                          label={t(item.kind)}
                        />
                      )}
                      {item.sameDocumentAccounts > 0 && (
                        <StatusPill
                          status="duplicate"
                          variant="danger"
                          label={t("review.list.widget.sameDocument", {
                            count: item.sameDocumentAccounts,
                          })}
                        />
                      )}
                    </Div>
                  }
                  actions={
                    cli ? null : person ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={openPhotos(item.id)}
                      >
                        {t("review.list.widget.viewPhotos")}
                      </Button>
                    ) : (
                      <Div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          onClick={open(
                            item.id,
                            ApiVerificationDecision.APPROVE,
                            appeal,
                          )}
                        >
                          {t("review.list.widget.approve")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={open(
                            item.id,
                            ApiVerificationDecision.REJECT,
                            appeal,
                          )}
                        >
                          {t("review.list.widget.reject")}
                        </Button>
                      </Div>
                    )
                  }
                />
                {item.message && (
                  <P className="m-0 whitespace-pre-wrap px-4 pb-3 text-sm text-muted-foreground">
                    {t("review.list.widget.message", { message: item.message })}
                  </P>
                )}
              </Div>
            );
          })}
        </Div>
      )}
    </WidgetShell>
  );
}

interface DecideWidgetProps {
  field: (typeof definition.POST)["fields"];
}

export function ApiUnlockReviewDecideWidget({
  field,
}: DecideWidgetProps): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const emptyField = useMemo(() => ({}), []);

  if (data?.status) {
    return (
      <WidgetShell className="gap-3">
        <Div className="flex items-start gap-3 rounded-xl border bg-card p-4">
          <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-success" />
          <Div className="flex flex-col gap-1">
            <P className="m-0 text-sm font-semibold">{t(data.status)}</P>
            <P
              className={
                data.documentDeleted
                  ? "m-0 text-sm text-muted-foreground"
                  : "m-0 text-sm font-medium text-destructive"
              }
            >
              {data.documentDeleted
                ? t("review.decide.widget.deleted")
                : t("review.decide.widget.notDeleted")}
            </P>
          </Div>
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
      <FormAlertWidget field={emptyField} />
      <UuidFieldWidget
        fieldName="verificationId"
        field={children.verificationId}
      />
      <SelectFieldWidget fieldName="decision" field={children.decision} />
      <SelectFieldWidget
        fieldName="rejectReason"
        field={children.rejectReason}
      />
    </WidgetShell>
  );
}

ApiUnlockReviewListWidget.cliWidget = true as const;
