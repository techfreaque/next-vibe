"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { SelfieCodeHint } from "@/api-keys/unlock/widget";

import { REFUND_APPEAL_OPEN_PARAM } from "./constants";
import definitions from "./definition";
import { RefundAppealStatus, type RefundAppealStatusDB } from "./enum";

export function RefundAppealStatusPill({
  status,
  label,
}: {
  status: (typeof RefundAppealStatusDB)[number];
  label: string;
}): JSX.Element {
  return (
    <StatusPill
      status={status}
      label={label}
      variant={
        status === RefundAppealStatus.PENDING
          ? "warning"
          : status === RefundAppealStatus.APPROVED
            ? "success"
            : "danger"
      }
    />
  );
}

export function CustomerRefundAppealsWidget(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definitions.GET>();
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const opened = useSearchParams().get(REFUND_APPEAL_OPEN_PARAM) === "1";
  if (!data || (data.payments.length === 0 && data.currentPage === 1)) {
    return data && (form?.getValues("caseId") || opened) ? (
      <P className="m-0 p-4 text-sm">{t("errors.ineligible")}</P>
    ) : null;
  }
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
  });

  return (
    <WidgetShell scroll={false}>
      <WidgetHeader title={t("customer.title")} />
      {data.payments.map((payment) => (
        <ListItem
          key={payment.paymentTransactionId}
          title={formatCurrency(
            Number(payment.amount),
            payment.currency,
            locale,
          )}
          subtitle={date.format(new Date(payment.paymentCreatedAt))}
          badges={
            payment.appeal ? (
              <RefundAppealStatusPill
                status={payment.appeal.status}
                label={t(payment.appeal.status)}
              />
            ) : (
              <StatusPill
                status="not-started"
                label={t("customer.notStarted")}
                variant="muted"
              />
            )
          }
          meta={
            <Div className="flex flex-col gap-1">
              <P className="m-0">
                {t(
                  payment.voided ? "customer.reasonVoided" : "customer.reason",
                )}
              </P>
              {payment.appeal?.status === RefundAppealStatus.APPROVED && (
                <P className="m-0">{t("customer.approved")}</P>
              )}
              {payment.appeal?.status === RefundAppealStatus.REJECTED && (
                <P className="m-0">{t("customer.denied")}</P>
              )}
              {!payment.appeal && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="self-start"
                  onClick={async () => {
                    const { default: endpoints } = await import("./definition");
                    navigation.push(endpoints.POST, {
                      data: {
                        paymentTransactionId: payment.paymentTransactionId,
                      },
                    });
                  }}
                >
                  {t("customer.appeal")}
                </Button>
              )}
            </Div>
          }
        />
      ))}
      {(data.currentPage > 1 || data.hasMore) && (
        <Div className="flex flex-row gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={data.currentPage === 1}
            onClick={() =>
              form?.setValue("page", data.currentPage - 1, {
                shouldDirty: true,
              })
            }
          >
            {t("paging.previous")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!data.hasMore}
            onClick={() =>
              form?.setValue("page", data.currentPage + 1, {
                shouldDirty: true,
              })
            }
          >
            {t("paging.next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}

export function SubmitRefundAppealWidget({
  field,
}: {
  field: (typeof definitions.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.POST>();
  const t = useWidgetTranslation<typeof definitions.POST>();
  const { children } = field;
  const form = useWidgetForm<typeof definitions.POST>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const paymentTransactionId = form?.watch("paymentTransactionId");
  const challenge = useEndpoint(
    { GET: definitions.GET },
    {
      read: {
        initialState: { page: 1, paymentTransactionId },
        queryOptions: {
          enabled: !!paymentTransactionId && !data?.appeal,
          staleTime: 0,
        },
      },
    },
    logger,
    user,
  ).read;
  const code = challenge.data?.selfieCode;
  return (
    <WidgetShell>
      <WidgetHeader title={t("submit.title")} />
      <NavigateButtonWidget field={children.back} />
      {data?.appeal ? (
        <Div className="flex flex-col items-start gap-2">
          <P className="m-0 text-sm">{t("submit.done")}</P>
          <RefundAppealStatusPill
            status={data.appeal.status}
            label={t(data.appeal.status)}
          />
        </Div>
      ) : (
        <>
          <FormAlertWidget field={{}} />
          <P className="m-0 text-sm">{t("submit.description")}</P>
          {code ? (
            <>
              <TextFieldWidget
                fieldName="cardLast4"
                field={children.cardLast4}
              />
              <TextFieldWidget
                fieldName="issuerCountry"
                field={children.issuerCountry}
              />
              <SelectFieldWidget
                fieldName="documentType"
                field={children.documentType}
              />
              <FileFieldWidget fieldName="document" field={children.document} />
              <SelfieCodeHint code={code.code} expiresAt={code.expiresAt} />
              <FileFieldWidget fieldName="selfie" field={children.selfie} />
              <P className="m-0 text-sm text-muted-foreground">
                {t("submit.privacy")}
              </P>
              <BooleanFieldWidget
                fieldName="biometricConsent"
                field={children.biometricConsent}
              />
              <SubmitButtonWidget<typeof definitions.POST>
                field={children.submit}
              />
            </>
          ) : challenge.data || challenge.error ? (
            <P className="m-0 text-sm">{t("errors.ineligible")}</P>
          ) : (
            <LoadingBlock />
          )}
        </>
      )}
    </WidgetShell>
  );
}
