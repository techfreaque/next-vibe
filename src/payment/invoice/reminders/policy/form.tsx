"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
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
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { CustomerPicker } from "@/contacts/partner/shared/customer-picker";

import { useInvoiceActionContext } from "../../[invoiceId]/get/hooks";
import definition from "./definition";

const STAGE_DAY_FIELDS = {
  stage1Days: "stage1Days",
  stage2Days: "stage2Days",
  stage3Days: "stage3Days",
} as const;

/** One form for each thing that can change: the days, a customer's rule, a paused invoice. */
export function InvoiceReminderPolicyForm({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;
  const action = form?.watch("action") ?? "save_policy";

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (!form.getValues("companyId")) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  const hydratedCompanyRef = useRef<string | undefined>(undefined);
  const [hydratedCompanyId, setHydratedCompanyId] = useState<
    string | undefined
  >(undefined);

  const shouldHydrate =
    interactive &&
    !data?.saved &&
    Boolean(companyId) &&
    action === "save_policy";

  const isHold = action === "set_hold";
  const invoiceId = form?.watch("invoiceId") ?? undefined;
  const { invoice, loading: invoiceLoading } = useInvoiceActionContext(
    invoiceId,
    interactive && isHold,
  );
  const guidedPromise =
    isHold &&
    form?.formState.defaultValues?.holdReason === "arrangement" &&
    Boolean(form?.formState.defaultValues?.invoiceId);
  const isPromise = isHold && form?.watch("holdReason") === "arrangement";
  const note = form?.watch("holdNote")?.trim();

  useEffect(() => {
    if (
      guidedPromise &&
      invoice?.reminderHold?.reason === "arrangement" &&
      invoice.reminderHold.note &&
      !form.getFieldState("holdNote").isDirty &&
      !form.getValues("holdNote")
    ) {
      form.setValue("holdNote", invoice.reminderHold.note, {
        shouldDirty: false,
      });
    }
  }, [form, guidedPromise, invoice]);

  const existingQuery = useApiQuery({
    endpoint: definition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: shouldHydrate },
    logger,
    user,
  });
  const existing = existingQuery.data;

  useEffect(() => {
    if (
      !form ||
      !existing ||
      !companyId ||
      action !== "save_policy" ||
      existing.selectedCompanyId !== companyId ||
      existingQuery.isFetching ||
      hydratedCompanyRef.current === companyId
    ) {
      return;
    }
    hydratedCompanyRef.current = companyId;
    form.reset({
      companyId,
      action: "save_policy",
      enabled: existing.policy.enabled,
      excluded: existing.policy.excluded,
      preDueDays: existing.policy.preDueDays,
      stage1Days: existing.policy.stage1Days,
      stage2Days: existing.policy.stage2Days,
      stage3Days: existing.policy.stage3Days,
      customStage1Text: existing.policy.customStage1Text ?? "",
      customStage2Text: existing.policy.customStage2Text ?? "",
      customStage3Text: existing.policy.customStage3Text ?? "",
      customerEmail: "",
      invoiceId: null,
      holdReason: "disputed",
      holdNote: "",
    });
    setHydratedCompanyId(companyId);
  }, [action, companyId, existing, existingQuery.isFetching, form]);

  const isHydrated = !shouldHydrate || hydratedCompanyId === companyId;
  const loadFailed =
    shouldHydrate &&
    !isHydrated &&
    !existingQuery.isLoading &&
    !existingQuery.isFetching &&
    Boolean(existingQuery.error);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("policy.back")}
    </Button>
  ) : undefined;

  const customerEmail = form?.watch("customerEmail") ?? undefined;
  const setCustomer = (email: string): void =>
    form.setValue("customerEmail", email, {
      shouldDirty: true,
      shouldValidate: true,
    });
  const customer = interactive ? (
    <Div className="flex flex-col gap-1">
      <CustomerPicker
        companyId={companyId}
        selected={
          customerEmail ? { name: customerEmail, email: null } : undefined
        }
        onSelect={({ email }) => setCustomer(email ?? "")}
      />
      {customerEmail === "" && (
        <P className="text-sm text-destructive">
          {t("policy.customerEmailRequired")}
        </P>
      )}
    </Div>
  ) : (
    <TextFieldWidget
      fieldName="customerEmail"
      field={field.children.customerEmail}
    />
  );
  const days = (
    <AdminFormSection title={t("policy.scheduleSection")} columns={2}>
      <NumberFieldWidget
        fieldName="preDueDays"
        field={field.children.preDueDays}
      />
      <NumberFieldWidget
        fieldName={STAGE_DAY_FIELDS.stage1Days}
        field={field.children.stage1Days}
      />
      <NumberFieldWidget
        fieldName={STAGE_DAY_FIELDS.stage2Days}
        field={field.children.stage2Days}
      />
      <NumberFieldWidget
        fieldName={STAGE_DAY_FIELDS.stage3Days}
        field={field.children.stage3Days}
      />
    </AdminFormSection>
  );

  return (
    <AdminForm
      title={
        guidedPromise
          ? t("arrangement.action")
          : toolCompanyId
            ? t(`actions.${action}`)
            : t("policy.saveTitle")
      }
      overrideTitle={guidedPromise}
      about={
        guidedPromise
          ? (invoice?.customerName ?? invoice?.invoiceNumber ?? undefined)
          : undefined
      }
      description={
        guidedPromise
          ? data?.saved
            ? undefined
            : t("arrangement.pause")
          : toolCompanyId
            ? t(`actionHints.${action}`)
            : t("policy.saveDescription")
      }
      backButton={backButton}
      primaryAction={
        isHydrated && !loadFailed ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{
              text: isPromise ? "arrangement.save" : "policy.saveAction",
            }}
            disabled={guidedPromise && (invoiceLoading || !invoice)}
          />
        ) : null
      }
      saved={data?.saved}
      result={
        data?.saved && (
          <ResultBanner
            variant="success"
            title={t(isPromise ? "arrangement.saved" : "policy.saveSuccess")}
            message={
              isPromise
                ? [note, t("arrangement.remaining")].filter(Boolean).join(" ")
                : undefined
            }
          >
            {isPromise && invoiceId && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  void import("../../[invoiceId]/get/definition").then(
                    ({ default: detail }) =>
                      navigation.push(detail.GET, {
                        urlPathParams: { invoiceId },
                      }),
                  )
                }
              >
                {t("arrangement.invoice")}
              </Button>
            )}
          </ResultBanner>
        )
      }
    >
      {/* In the tools every operation has its own button on the policy page. */}
      {!toolCompanyId && (
        <AdminFormSection title={t("fields.action")} columns={2}>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
          <SelectFieldWidget fieldName="action" field={field.children.action} />
        </AdminFormSection>
      )}

      {loadFailed ? (
        <ResultBanner
          variant="danger"
          title={t("errors.server.title")}
          message={t("errors.server.description")}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void existingQuery.refetch()}
          >
            {t("policy.retry")}
          </Button>
        </ResultBanner>
      ) : !isHydrated ? (
        <LoadingBlock />
      ) : action === "save_policy" ? (
        <>
          <AdminFormSection title={t("policy.companySection")}>
            <BooleanFieldWidget
              fieldName="enabled"
              field={field.children.enabled}
            />
            {/* Excluding is meant for single customers; shown here only to undo it. */}
            {existing?.policy.excluded && (
              <BooleanFieldWidget
                fieldName="excluded"
                field={field.children.excluded}
              />
            )}
          </AdminFormSection>
          {days}
          <AdminFormSection title={t("policy.customTextSection")}>
            <TextareaFieldWidget
              fieldName="customStage1Text"
              field={field.children.customStage1Text}
            />
            <TextareaFieldWidget
              fieldName="customStage2Text"
              field={field.children.customStage2Text}
            />
            <TextareaFieldWidget
              fieldName="customStage3Text"
              field={field.children.customStage3Text}
            />
          </AdminFormSection>
        </>
      ) : action === "upsert_customer_override" ? (
        <>
          <AdminFormSection title={t("fields.customerEmail")}>
            {customer}
            <BooleanFieldWidget
              fieldName="excluded"
              field={field.children.excluded}
            />
          </AdminFormSection>
          {!form?.watch("excluded") && days}
        </>
      ) : action === "delete_customer_override" ? (
        <AdminFormSection title={t("fields.customerEmail")}>
          {customer}
        </AdminFormSection>
      ) : (
        <AdminFormSection title={t("fields.invoiceId")}>
          {!guidedPromise && (
            <EntityPickerFieldWidget
              fieldName="invoiceId"
              field={field.children.invoiceId}
              listData={{ companyId }}
              selectedLabel={invoice?.invoiceNumber ?? undefined}
            />
          )}
          {invoiceLoading && <LoadingBlock />}
          {invoice && (
            <P className="break-words text-sm text-muted-foreground">
              {[
                invoice.customerName,
                invoice.invoiceNumber,
                `${t("fields.openAmount")}: ${formatMoney(invoice.amountDue, invoice.currency, locale)}`,
              ]
                .filter(Boolean)
                .join(" · ")}
            </P>
          )}
          {guidedPromise && !invoice && !invoiceLoading && (
            <P className="text-sm text-destructive">
              {t("errors.notFound.description")}
            </P>
          )}
          {isHold && (
            <>
              {!guidedPromise && (
                <SelectFieldWidget
                  fieldName="holdReason"
                  field={field.children.holdReason}
                />
              )}
              <TextareaFieldWidget
                fieldName="holdNote"
                field={
                  isPromise
                    ? {
                        ...field.children.holdNote,
                        label: "arrangement.note",
                        placeholder: "arrangement.example",
                      }
                    : field.children.holdNote
                }
              />
            </>
          )}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
