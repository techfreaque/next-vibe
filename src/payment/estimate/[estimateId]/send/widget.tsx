"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { copyToClipboard } from "next-vibe/ui/lib/clipboard";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { SendChoice } from "@/payment/document-delivery/send-choice";

import estimateGetDefinition from "../get/definition";
import type definition from "./definition";

export function EstimateSendWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const logger = useWidgetLogger();
  const [copied, setCopied] = useState(false);
  const sent = data?.success === true;
  const viewUrl = data?.viewUrl;
  const form = useWidgetForm<typeof definition.POST>();
  const estimateId = form.watch("estimateId");
  const emailTo = form.watch("emailTo");
  const interactive = useWidgetIsInteractive();
  const user = useWidgetUser();

  // The customer's saved address stands ready; a typed one stays.
  const estimate = useApiQuery({
    endpoint: estimateGetDefinition.GET,
    urlPathParams: { estimateId: estimateId ?? "" },
    options: { enabled: interactive && !sent && Boolean(estimateId) },
    logger,
    user,
  });
  const savedEmail = estimate.data?.customerEmail ?? undefined;
  const filled = useRef(false);
  useEffect(() => {
    if (savedEmail && !filled.current && !form.getValues("emailTo")) {
      filled.current = true;
      form.setValue("emailTo", savedEmail);
    }
  }, [form, savedEmail]);

  const copyLink = (): void => {
    if (!viewUrl) {
      return;
    }
    void copyToClipboard(viewUrl, logger).then((ok) => {
      setCopied(ok);
      return undefined;
    });
  };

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
      title={t("post.title")}
      backButton={backButton}
      primaryAction={
        sent || !interactive ? null : (
          <SendChoice
            recipient={emailTo}
            loading={estimate.isLoading}
            sendLabel={t("widget.submit")}
            skipLabel={t("widget.markOnly")}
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
          title={t("post.success.title")}
          message={
            data.message ??
            (data.emailedTo
              ? t("share.emailed", { email: data.emailedTo })
              : t("share.noEmail"))
          }
        >
          {viewUrl && (
            <Button type="button" size="sm" onClick={copyLink}>
              {copied ? t("share.linkCopied") : t("share.copyLink")}
            </Button>
          )}
          {navigation.canGoBack && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigation.pop()}
            >
              {t("widget.back")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        <Div className="flex flex-col gap-4">
          <EmailFieldWidget fieldName="emailTo" field={children.emailTo} />
          <P className="text-sm text-muted-foreground">
            {t("widget.sendNote")}
          </P>
        </Div>
      )}
    </AdminForm>
  );
}
