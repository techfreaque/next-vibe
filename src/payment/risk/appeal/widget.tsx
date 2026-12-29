"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { H2, P } from "next-vibe/ui/components/typography";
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
import { type JSX, useContext } from "react";

import { SelfieCodeHint } from "@/api-keys/unlock/widget";
import { PlansPageContext } from "@/subscription/create/plans-page-context";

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
  const page = useContext(PlansPageContext) !== null;
  const opened = useSearchParams().get(REFUND_APPEAL_OPEN_PARAM) === "1";
  if (!data || (data.payments.length === 0 && data.currentPage === 1)) {
    return data && (form?.getValues("caseId") || opened) ? (
      <P className={page ? "m-0 mt-8 text-[15px]" : "m-0 p-4 text-sm"}>
        {t("errors.ineligible")}
      </P>
    ) : null;
  }
  const date = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: page ? "long" : "medium",
  });

  type Payment = (typeof data.payments)[number];
  const amount = (payment: Payment): string =>
    formatCurrency(Number(payment.amount), payment.currency, locale);
  const state = (payment: Payment): JSX.Element =>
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
    );
  const decision = (payment: Payment): JSX.Element => (
    <Div className={page ? "flex flex-col gap-3" : "flex flex-col gap-1"}>
      <P className="m-0">
        {t(payment.voided ? "customer.reasonVoided" : "customer.reason")}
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
          size={page ? "default" : "sm"}
          variant="outline"
          className={page ? "h-11 self-start text-base" : "self-start"}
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
  );
  const paging = (data.currentPage > 1 || data.hasMore) && (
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
  );

  // The credits page prints it like its other rows: no box, readable text.
  if (page) {
    return (
      <Div className="mt-5 flex flex-col divide-y rounded-xl border bg-card sm:mt-8">
        {data.payments.map((payment) => (
          <Div
            key={payment.paymentTransactionId}
            data-testid="refund-decision"
            className="flex flex-col gap-1 p-4 text-[15px] sm:p-6"
          >
            <H2 className="m-0 border-none pb-0 text-lg font-semibold leading-snug tracking-tight">
              {t(
                payment.voided
                  ? "customer.voidedTitle"
                  : "customer.refundedTitle",
                { amount: amount(payment) },
              )}
            </H2>
            <Span className="text-muted-foreground">
              {[
                t("customer.paidOn", {
                  date: date.format(new Date(payment.paymentCreatedAt)),
                }),
                ...(payment.appeal ? [t(payment.appeal.status)] : []),
              ].join(" · ")}
            </Span>
            <Div className="mt-1">{decision(payment)}</Div>
          </Div>
        ))}
        {paging && <Div className="p-4">{paging}</Div>}
      </Div>
    );
  }

  return (
    <WidgetShell scroll={false}>
      <WidgetHeader title={t("customer.title")} />
      {data.payments.map((payment) => (
        <ListItem
          key={payment.paymentTransactionId}
          title={amount(payment)}
          subtitle={date.format(new Date(payment.paymentCreatedAt))}
          badges={state(payment)}
          meta={decision(payment)}
        />
      ))}
      {paging}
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
