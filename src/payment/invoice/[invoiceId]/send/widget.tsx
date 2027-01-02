"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Copy } from "next-vibe/ui/components/icons/Copy";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { SendChoice } from "@/payment/document-delivery/send-choice";

import { scopedTranslation as draftTranslation } from "../../create/i18n";
import deliverDefinition from "../deliver/definition";
import definition from "./definition";

export function InvoiceSendWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const invoiceId = form.watch("invoiceId");
  const emailTo = form.watch("emailTo");
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const { t: draftT } = draftTranslation.scopedT(locale);
  const sent = data?.success === true;

  // The customer's saved address stands ready; a typed one stays.
  const delivery = useApiQuery({
    endpoint: deliverDefinition.GET,
    urlPathParams: { invoiceId: invoiceId ?? "" },
    options: { enabled: interactive && !sent && Boolean(invoiceId) },
    logger,
    user,
  });
  const issued = useApiQuery({
    endpoint: definition.GET,
    urlPathParams: { invoiceId: invoiceId ?? "" },
    options: { enabled: interactive && sent && Boolean(invoiceId) },
    logger,
    user,
  });
  const savedEmail = delivery.data?.defaultRecipientEmail ?? undefined;
  const filled = useRef(false);
  useEffect(() => {
    if (savedEmail && !filled.current && !form.getValues("emailTo")) {
      filled.current = true;
      form.setValue("emailTo", savedEmail);
    }
  }, [form, savedEmail]);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  ) : undefined;
  const openEmail = (): void => {
    void import("../deliver/definition").then((deliver) =>
      navigation.replace(deliver.default.POST, {
        urlPathParams: { invoiceId },
        data: { isResend: false },
        renderInModal: true,
      }),
    );
  };

  return (
    <AdminForm
      title={t("post.title")}
      backButton={backButton}
      primaryAction={
        sent || !interactive ? null : (
          <SendChoice
            recipient={emailTo}
            loading={delivery.isLoading}
            sendLabel={t("widget.issueAndSend")}
            skipLabel={t("widget.issueOnly")}
            onSkip={() => {
              filled.current = true;
              form.setValue("emailTo", undefined, { shouldValidate: true });
            }}
          />
        )
      }
    >
      {sent ? (
        <ResultBanner
          variant={data.message ? "warning" : "success"}
          title={
            issued.data
              ? t("widget.issued", { number: issued.data.number })
              : t("post.success.title")
          }
          message={
            data.message ??
            (data.emailedTo
              ? t("widget.sentTo", { email: data.emailedTo })
              : t("widget.sent"))
          }
        >
          <Div className="flex flex-wrap items-end gap-2">
            {interactive && invoiceId && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  void import("../get/definition").then(
                    ({ default: invoice }) => {
                      navigation.push(invoice.GET, {
                        urlPathParams: { invoiceId },
                        renderInModal: false,
                      });
                      return undefined;
                    },
                  );
                }}
              >
                {draftT("post.widget.viewButton")}
                {issued.data?.number ? ` · ${issued.data.number}` : ""}
              </Button>
            )}
            {interactive && invoiceId && !data.emailedTo && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={openEmail}
              >
                {t("delivery.send")}
              </Button>
            )}
            {data.viewUrl && (
              <InvoiceShareLink viewUrl={data.viewUrl} compact />
            )}
          </Div>
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          <EmailFieldWidget fieldName="emailTo" field={children.emailTo} />
          <P className="text-sm text-muted-foreground">
            {t(
              delivery.data?.eInvoice
                ? "widget.explainEInvoice"
                : "widget.explain",
            )}
          </P>
        </Div>
      )}
    </AdminForm>
  );
}

export function InvoiceShareLink({
  viewUrl,
  compact = false,
}: {
  viewUrl: string;
  /** Only the copy button, where the address itself says nothing. */
  compact?: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const logger = useWidgetLogger();
  const interactive = useWidgetIsInteractive();
  const [copied, setCopied] = useState<boolean>();

  const copyLink = async (): Promise<void> => {
    const success = await copyToClipboard(viewUrl, logger).catch(() => false);
    setCopied(success);
  };
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      {(!compact || !interactive) && (
        <>
          <Span className="text-xs text-muted-foreground">
            {t("widget.viewUrl")}
          </Span>
          <Span className="text-xs font-mono break-all text-foreground">
            {viewUrl}
          </Span>
        </>
      )}
      {interactive && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-1 self-start"
          onClick={() => void copyLink()}
        >
          <Copy className="size-4" />
          {t(copied === true ? "widget.copied" : "widget.copy")}
        </Button>
      )}
      {copied === false && (
        <P className="text-sm text-destructive">{t("widget.copyError")}</P>
      )}
    </Div>
  );
}

export function InvoiceShareWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  ) : undefined;

  return (
    <WidgetShell layout="page" className="mx-auto max-w-3xl">
      <WidgetHeader
        size="page"
        title={t("delivery.share")}
        subtitle={data?.number}
        backButton={backButton}
      />
      <FormAlertWidget field={{}} />
      {!data && interactive && (
        <EntityPickerFieldWidget
          field={children.invoiceId}
          fieldName="invoiceId"
        />
      )}
      {data && (
        <Div className="flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4">
          <InvoiceShareLink viewUrl={data.viewUrl} />
          <Div className="flex min-w-0 flex-col gap-2 border-t pt-3">
            {data.recipient ? (
              <>
                <P className="text-sm text-muted-foreground">
                  {t("delivery.recipient")}
                </P>
                <P className="break-all text-sm">{data.recipient}</P>
              </>
            ) : (
              <P className="text-sm text-muted-foreground">
                {t("delivery.noRecipient")}
              </P>
            )}
            {data.deliveryStatus !== "ready" && (
              <P className="text-sm">
                {t(`delivery.states.${data.deliveryStatus}`)}
              </P>
            )}
            {interactive &&
              data.recipient &&
              (data.deliveryStatus === "ready" ||
                data.deliveryStatus === "retryable") && (
                <Button
                  type="button"
                  className="self-start"
                  onClick={() => {
                    if (data.recipient) {
                      navigation.push(definition.PATCH, {
                        urlPathParams: { invoiceId: data.id },
                        data: { expectedRecipient: data.recipient },
                        renderInModal: true,
                      });
                    }
                  }}
                >
                  {t("delivery.send")}
                </Button>
              )}
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}

export function InvoiceEmailWidget({
  field: { children },
}: {
  field: typeof definition.PATCH.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const data = useWidgetValue<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const recipient = form.watch("expectedRecipient");
  const [recipientPrefilled] = useState(() =>
    Boolean(form.getValues("expectedRecipient")),
  );

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("delivery.send")}
      description={!data ? t("delivery.confirmDescription") : undefined}
      backButton={backButton}
      primaryAction={
        !data && interactive ? (
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "delivery.send" }}
          />
        ) : null
      }
    >
      {data ? (
        <ResultBanner
          variant="success"
          title={t("delivery.send")}
          message={t(`delivery.states.${data.deliveryStatus}`)}
        />
      ) : (
        interactive && (
          <Div className="flex flex-col gap-4">
            <EntityPickerFieldWidget
              field={children.invoiceId}
              fieldName="invoiceId"
            />
            {recipientPrefilled && recipient ? (
              <Div className="flex flex-col gap-1">
                <P className="text-sm text-muted-foreground">
                  {t("delivery.recipient")}
                </P>
                <P className="break-all text-sm">{recipient}</P>
              </Div>
            ) : (
              <EmailFieldWidget
                field={children.expectedRecipient}
                fieldName="expectedRecipient"
              />
            )}
          </Div>
        )
      )}
    </AdminForm>
  );
}
