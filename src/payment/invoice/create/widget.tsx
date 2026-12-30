"use client";

import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useContext, useMemo } from "react";
import { useController } from "react-hook-form";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";
import companyDefinition from "@/companies/[companyId]/get/definition";
import { DocumentField } from "@/finance/document-form";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { InvoiceStatus } from "../../enum";
import { scopedTranslation as issueTranslation } from "../[invoiceId]/send/i18n";
import { InvoiceDraftForm } from "../shared/draft-form";
import { InvoiceDraftLayoutContext } from "../shared/draft-layout";
import type definition from "./definition";

export function InvoiceCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const { push, replace } = useWidgetNavigation();
  const disabled = useWidgetDisabled();
  const isSubmitting = useWidgetIsSubmitting();
  const submit = useWidgetOnSubmit();
  const platform = useWidgetPlatform();
  const embedded = useContext(InvoiceDraftLayoutContext) === "embedded";
  const saveFailed = useWidgetResponse()?.success === false;
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.POST>();
  const { field: companyField } = useController({
    control: form.control,
    name: "companyId",
  });
  const companyId = companyField.value;
  const toolCompanyId = useToolCompanyId();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const workspace = useWorkspaceCompany();
  const workspaceCompany = workspace?.companies.find(
    ({ id }) => id === companyId,
  );
  // The invoice uses the saved company details even if the workspace was
  // opened before an owner edited them.
  const readCompany = interactive && !data?.invoice?.id && Boolean(companyId);
  const companyOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { companyId },
        queryOptions: { enabled: readCompany },
      },
    }),
    [companyId, readCompany],
  );
  const companyRead = useEndpoint(
    companyDefinition,
    companyOptions,
    logger,
    user,
  ).read;
  const savedCompany = companyRead?.data;
  const company =
    savedCompany?.id === companyId ? savedCompany : workspaceCompany;

  const quickIssue =
    interactive &&
    !embedded &&
    platform !== Platform.CLI &&
    platform !== Platform.MCP;
  const { t: issueT } = issueTranslation.scopedT(locale);

  const handleView = (invoiceId: string): void => {
    void import("../[invoiceId]/get/definition").then((module) => {
      replace(module.default.GET, { urlPathParams: { invoiceId } });
      return undefined;
    });
  };

  const handleSend = (invoiceId: string): void => {
    void import("../[invoiceId]/send/definition").then((module) => {
      push(module.default.POST, {
        urlPathParams: { invoiceId },
        renderInModal: true,
      });
      return undefined;
    });
  };

  if (data?.invoice?.status === InvoiceStatus.OPEN) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={
            data.invoice.invoiceNumber
              ? t("post.widget.issuedNumber", {
                  number: data.invoice.invoiceNumber,
                })
              : issueT("post.success.title")
          }
          message={t("post.widget.issuedWithoutEmail", {
            amount: formatMoney(
              data.invoice.amount,
              data.invoice.currency,
              locale,
            ),
          })}
        >
          {interactive && (
            <Button type="button" onClick={() => handleView(data.invoice.id)}>
              {t("post.widget.viewButton")}
            </Button>
          )}
        </ResultBanner>
      </WidgetShell>
    );
  }
  if (data?.invoice) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant={data.message ? "warning" : "success"}
          title={
            data.invoice.invoiceSequenceNumber !== null
              ? t("post.widget.draftSavedNumber", {
                  number: data.invoice.invoiceSequenceNumber,
                })
              : t("post.widget.draftSaved")
          }
          message={
            data.message ??
            t("post.widget.draftNext", {
              amount: formatMoney(
                data.invoice.amount,
                data.invoice.currency,
                locale,
              ),
            })
          }
        >
          {interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => handleSend(data.invoice.id)}
              >
                {t("post.widget.sendNow")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleView(data.invoice.id)}
              >
                {t("post.widget.viewButton")}
              </Button>
            </Div>
          )}
        </ResultBanner>
      </WidgetShell>
    );
  }
  return (
    <InvoiceDraftForm
      fields={field.children}
      companyId={companyId}
      companyCurrency={
        company?.id === companyId ? (company?.currency ?? undefined) : undefined
      }
      title={t("post.title")}
      subtitle={quickIssue ? undefined : t("post.widget.draftHint")}
      quickIssue={quickIssue}
      draftAction={
        quickIssue && submit && !disabled ? (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => {
              form.setValue("issueNow", false);
              submit();
            }}
          >
            {t("post.widget.submit")}
          </Button>
        ) : undefined
      }
      companyPicker={
        !toolCompanyId && (
          <DocumentField label={t("companyId.label")}>
            {interactive && !disabled ? (
              <DocumentScopePicker
                kind="company"
                value={companyId}
                appliedLabel={
                  company?.id === companyId ? company?.name : undefined
                }
                required
                onSelect={(id) => companyField.onChange(id)}
              />
            ) : (
              <EntityPickerFieldWidget
                fieldName="companyId"
                showLabel={false}
                field={field.children.companyId}
              />
            )}
          </DocumentField>
        )
      }
    >
      {quickIssue && submit && !disabled ? (
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            form.setValue("issueNow", true);
            submit();
          }}
        >
          {t(isSubmitting ? "post.widget.saving" : "post.widget.issueOnly")}
        </Button>
      ) : (
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text: saveFailed ? "post.widget.retrySave" : "post.widget.submit",
            loadingText: "post.widget.saving",
          }}
        />
      )}
    </InvoiceDraftForm>
  );
}
