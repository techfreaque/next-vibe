"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import journalEntryGetDef from "../../../journal/[entryId]/get/definition";
import draftContextDef from "../../../journal/create/context/definition";
import provisionsListDef from "../../list/definition";
import { formatCents, todayIsoDate } from "../../model";
import type definition from "./definition";

export function ProvisionActionWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const editing = interactive && !responseOnly && !data?.eventId;
  const toolCompanyId = useToolCompanyId();

  const companyId = form.watch("companyId") ?? toolCompanyId;
  const eventType = form.watch("eventType");
  const amountCents = form.watch("amountCents");
  const counterAccountId = form.watch("counterAccountId");

  useEffect(() => {
    if (!editing || !toolCompanyId) {
      return;
    }
    if (!form.getValues("companyId")) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [editing, form, toolCompanyId]);

  useEffect(() => {
    if (!editing) {
      return;
    }
    if (!form.getValues("eventDate")) {
      form.setValue("eventDate", todayIsoDate(), { shouldDirty: false });
    }
    if (!form.getValues("idempotencyKey")) {
      form.setValue(
        "idempotencyKey",
        `prv-evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        { shouldDirty: false },
      );
    }
  }, [editing, form]);

  const draftContextOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId: companyId ?? "" },
        queryOptions: { enabled: editing && Boolean(companyId) },
      },
    }),
    [companyId, editing],
  );
  const contextRead = useEndpoint(
    draftContextDef,
    draftContextOptions,
    logger,
    user,
  ).read;
  const contextData = contextRead?.response?.success
    ? contextRead.response.data
    : undefined;
  const companyScope =
    contextData?.scopeCompanyId === companyId ? contextData : undefined;
  const accounts = companyScope?.accounts ?? [];
  const companyCurrency = companyScope?.currency ?? "EUR";
  const canWrite = companyScope ? companyScope.canWrite : true;

  const needsCounterAccount =
    eventType === "UTILIZE" || eventType === "RELEASE";
  const formattedPreviewAmount =
    Number.isSafeInteger(Number(amountCents)) && Number(amountCents) > 0
      ? formatMoney(formatCents(Number(amountCents)), companyCurrency, locale)
      : null;

  const openList = (): void => {
    navigation.push(provisionsListDef.GET, {
      data: companyId ? { companyId } : undefined,
    });
  };

  const openJournal = (entryId: string): void => {
    navigation.push(journalEntryGetDef.GET, {
      urlPathParams: { entryId },
    });
  };

  if (data?.eventId) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("action.title")}
          subtitle={t("action.description")}
          actions={
            interactive && !responseOnly ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("action.viewProvisions")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openJournal(data.journalEntryId)}
                >
                  {t("action.openJournal")}
                </Button>
              </Div>
            ) : undefined
          }
        />

        <ResultBanner
          variant={data.idempotentReplay ? "info" : "success"}
          title={t("action.success")}
          message={
            data.idempotentReplay
              ? t("action.idempotentNotice", {
                  eventType: t(`eventType.${data.eventTypeOut}`),
                  journalEntryNumber: data.journalEntryNumber,
                })
              : t("action.appliedNotice", {
                  eventType: t(`eventType.${data.eventTypeOut}`),
                  provisionNumber: data.provisionNumber,
                  journalEntryNumber: data.journalEntryNumber,
                })
          }
        />

        <DetailGrid>
          <DetailField
            label={t("fields.provisionNumber")}
            value={data.provisionNumber}
          />
          <DetailField
            label={t("fields.eventType")}
            value={t(`eventType.${data.eventTypeOut}`)}
          />
          <DetailField
            label={t("fields.eventDate")}
            value={formatDocDate(data.eventDateOut, locale)}
          />
          <DetailField
            label={t("fields.amountCents")}
            value={formatMoney(
              formatCents(data.amountCentsOut),
              data.currency,
              locale,
            )}
          />
          <DetailField
            label={t("fields.journalEntryNumber")}
            value={data.journalEntryNumber}
          />
          <DetailField
            label={t("fields.status")}
            value={t(`status.${data.status}`)}
          />
          <DetailField
            label={t("fields.remainingAmountCents")}
            value={formatMoney(
              formatCents(data.remainingAmountCents),
              data.currency,
              locale,
            )}
          />
        </DetailGrid>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("action.title")}
        subtitle={t("action.description")}
        backButton={
          interactive && !responseOnly && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("action.back")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {editing && !canWrite && (
        <ResultBanner variant="warning" title={t("action.readOnlyNotice")} />
      )}

      {editing && canWrite && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("action.detailsSection")}>
            <Div className="grid gap-3 @md:grid-cols-2">
              {!toolCompanyId && (
                <DocumentScopePicker
                  kind="company"
                  value={companyId}
                  onSelect={(next) => {
                    form.setValue("companyId", next, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              )}
              <SelectFieldWidget
                fieldName="eventType"
                field={children.eventType}
              />
              <TextFieldWidget
                fieldName="eventDate"
                field={children.eventDate}
              />
              <Div className="flex flex-col gap-1">
                <NumberFieldWidget
                  fieldName="amountCents"
                  field={children.amountCents}
                />
                {formattedPreviewAmount && (
                  <Span className="text-xs text-muted-foreground">
                    {formattedPreviewAmount}
                  </Span>
                )}
              </Div>
              <TextFieldWidget fieldName="notes" field={children.notes} />
            </Div>
          </SectionGroup>

          <SectionGroup title={t("action.accountingSection")}>
            <Div className="grid gap-3 @md:grid-cols-2">
              {needsCounterAccount && (
                <Div className="flex flex-col gap-1">
                  <Span className="text-sm font-medium">
                    {t("fields.counterAccountId")}
                  </Span>
                  <Select
                    value={counterAccountId ?? ""}
                    onValueChange={(value) =>
                      form.setValue("counterAccountId", value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={t("action.selectCounterAccount")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((acc) => (
                        <SelectItem key={acc.id} value={acc.id}>
                          {`${acc.code} · ${acc.name}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Span className="text-xs text-muted-foreground">
                    {t("action.counterAccountHint")}
                  </Span>
                </Div>
              )}

              <Div className="flex flex-col gap-1">
                <TextFieldWidget
                  fieldName="idempotencyKey"
                  field={children.idempotencyKey}
                />
                <Div className="flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      form.setValue(
                        "idempotencyKey",
                        `prv-evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
                        { shouldDirty: true, shouldValidate: true },
                      );
                    }}
                  >
                    {t("action.generateKeyAction")}
                  </Button>
                </Div>
              </Div>
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "action.submitAction" }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
