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
  useWidgetIsSubmitting,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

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
  const submitting = useWidgetIsSubmitting();
  const onSubmit = useWidgetOnSubmit();
  const user = useWidgetUser();

  // The customer's saved address stands ready; a typed one stays.
  const saved = useApiQuery({
    endpoint: estimateGetDefinition.GET,
    urlPathParams: { estimateId: estimateId ?? "" },
    options: { enabled: interactive && !sent && Boolean(estimateId) },
    logger,
    user,
  }).data;
  const savedEmail = saved?.customerEmail ?? undefined;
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
        sent ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: emailTo ? "widget.submit" : "widget.markOnly" }}
          />
        )
      }
      secondaryActions={
        !sent && interactive && emailTo ? (
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => {
              form.setValue("emailTo", undefined, { shouldValidate: true });
              onSubmit?.();
            }}
          >
            {t("widget.markOnly")}
          </Button>
        ) : undefined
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
