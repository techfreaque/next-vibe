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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import journalEntryGetDef from "@/chart-of-accounts/journal/[entryId]/get/definition";
import draftContextDef from "@/chart-of-accounts/journal/create/context/definition";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import debtListDef from "../../list/definition";
import facilityDef from "../definition";
import type definition from "./definition";

const USE_FACILITY_DEFAULT = "__default__";

export function DebtPostInstalmentWidget({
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
  const posted = Boolean(data?.journalEntryId);
  const editing = interactive && !responseOnly && !posted;
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId") ?? toolCompanyId;
  const liabilityAccountId = form.watch("liabilityAccountId");
  const interestExpenseAccountId = form.watch("interestExpenseAccountId");
  const cashAccountId = form.watch("cashAccountId");

  useEffect(() => {
    if (!editing || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, {
        shouldDirty: false,
        shouldValidate: true,
      });
    }
  }, [editing, form, toolCompanyId]);

  const draftContextOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId },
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

  const facilitiesRead = useEndpoint(
    debtListDef,
    useMemo(
      () => ({
        read: {
          initialState: { companyId },
          queryOptions: { enabled: editing && Boolean(companyId) },
        },
      }),
      [companyId, editing],
    ),
    logger,
    user,
  ).read;
  const facilities = (
    facilitiesRead?.response?.success
      ? facilitiesRead.response.data.facilities
      : []
  ).filter((entry) => entry.status === "ACTIVE");
  const facilityId = form.watch("facilityId");
  const facility = facilities.find((entry) => entry.id === facilityId);
  const facilityRead = useEndpoint(
    facilityDef,
    useMemo(
      () => ({
        read: {
          urlPathParams: { facilityId },
          queryOptions: { enabled: editing && Boolean(facilityId) },
        },
      }),
      [editing, facilityId],
    ),
    logger,
    user,
  ).read;
  const record = facilityRead?.response?.success
    ? facilityRead.response.data
    : undefined;
  const openInstalments = (
    record?.id === facilityId ? record.instalments : []
  ).filter((entry) => entry.status === "SCHEDULED");
  const instalmentId = form.watch("instalmentId");
  const instalmentNumber = form.watch("instalmentNumber");
  const instalment = openInstalments.find(
    (entry) =>
      entry.id === instalmentId || entry.instalmentNumber === instalmentNumber,
  );
  const needsRate = Boolean(
    facility &&
    companyScope?.currency &&
    facility.currency !== companyScope.currency,
  );

  const chooseInstalment = (
    next: (typeof openInstalments)[number] | undefined,
  ): void => {
    form.setValue("instalmentId", next?.id, { shouldDirty: true });
    form.setValue("instalmentNumber", undefined);
    form.setValue("postingDate", next?.dueDate, { shouldDirty: true });
  };

  // The next open instalment is the one people book almost every time.
  const nextInstalment = openInstalments[0];
  useEffect(() => {
    if (editing && nextInstalment && !instalmentId && !instalmentNumber) {
      form.setValue("instalmentId", nextInstalment.id);
      form.setValue("postingDate", nextInstalment.dueDate);
    }
  }, [editing, form, instalmentId, instalmentNumber, nextInstalment]);

  const savedAccount = (accountId: string | null | undefined): string => {
    const account = accounts.find((entry) => entry.id === accountId);
    return account
      ? `${account.code} · ${account.name}`
      : t("postInstalment.chooseAccount");
  };

  const openJournal = (entryId: string): void => {
    navigation.push(journalEntryGetDef.GET, {
      urlPathParams: { entryId },
    });
  };

  const openList = (): void => {
    navigation.push(debtListDef.GET, {
      data: companyId ? { companyId } : undefined,
    });
  };

  if (data?.journalEntryId) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader
          size="page"
          title={t("postInstalment.title")}
          subtitle={t("postInstalment.description")}
          actions={
            interactive && !responseOnly ? (
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openList}
                >
                  {t("postInstalment.viewFacilities")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openJournal(data.journalEntryId)}
                >
                  {t("postInstalment.openJournal")}
                </Button>
              </Div>
            ) : undefined
          }
        />

        <ResultBanner
          variant="success"
          title={t("postInstalment.success")}
          message={t("postInstalment.postedNotice", {
            number: String(data.instalmentNumberOut),
            facilityNumber: data.facilityNumber,
            entryNumber: data.journalEntryNumber,
          })}
        />

        {data.facilityStatus === "PAID_OFF" && (
          <ResultBanner
            variant="info"
            title={t("facilityStatus.PAID_OFF")}
            message={t("postInstalment.paidOffNotice")}
          />
        )}

        <DetailGrid>
          <DetailField
            label={t("fields.facilityNumber")}
            value={data.facilityNumber}
          />
          <DetailField
            label={t("fields.instalmentNumber")}
            value={`#${data.instalmentNumberOut}`}
          />
          <DetailField
            label={t("fields.postingDate")}
            value={formatDocDate(data.postingDateOut, locale)}
          />
          <DetailField
            label={t("fields.journalEntryNumber")}
            value={data.journalEntryNumber}
          />
          <DetailField
            label={t("fields.principalPayment")}
            value={formatMoney(data.principalPayment, data.currency, locale)}
          />
          <DetailField
            label={t("fields.interestPayment")}
            value={formatMoney(data.interestPayment, data.currency, locale)}
          />
          <DetailField
            label={t("fields.totalPayment")}
            value={formatMoney(data.totalPayment, data.currency, locale)}
          />
          <DetailField
            label={t("fields.remainingInstalments")}
            value={String(data.remainingInstalments)}
          />
        </DetailGrid>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("postInstalment.title")}
        subtitle={t("postInstalment.description")}
        backButton={
          interactive && !responseOnly && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("postInstalment.back")}
            </Button>
          ) : undefined
        }
      />

      <FormAlertWidget field={{}} />

      {editing && (
        <Div className="flex flex-col gap-5">
          <SectionGroup title={t("postInstalment.detailsSection")}>
            <Div className="grid gap-3 @md:grid-cols-2">
              {!toolCompanyId && (
                <DocumentScopePicker
                  kind="company"
                  required
                  value={companyId}
                  onSelect={(next) => {
                    form.setValue("companyId", next, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                />
              )}
              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("postInstalment.whichLoan")}
                </Span>
                <Select
                  value={facility?.id ?? ""}
                  onValueChange={(value) => {
                    form.setValue("facilityId", value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    chooseInstalment(undefined);
                  }}
                >
                  <SelectTrigger aria-label={t("postInstalment.whichLoan")}>
                    <SelectValue placeholder={t("postInstalment.chooseLoan")} />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        {`${entry.name} · ${entry.lenderName}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("postInstalment.whichInstalment")}
                </Span>
                <Select
                  value={instalment?.id ?? ""}
                  onValueChange={(value) =>
                    chooseInstalment(
                      openInstalments.find((entry) => entry.id === value),
                    )
                  }
                >
                  <SelectTrigger
                    aria-label={t("postInstalment.whichInstalment")}
                  >
                    <SelectValue
                      placeholder={t("postInstalment.chooseInstalment")}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {openInstalments.map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        {`#${entry.instalmentNumber} · ${formatDocDate(entry.dueDate, locale)} · ${formatMoney(entry.totalPayment, facility?.currency ?? "", locale)}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
              <TextFieldWidget
                fieldName="postingDate"
                field={children.postingDate}
              />
              {needsRate && (
                <NumberFieldWidget
                  fieldName="exchangeRate"
                  presentation="quantity"
                  field={children.exchangeRate}
                />
              )}
            </Div>
            {facility && instalment && (
              <Div className="mt-4">
                <DetailGrid>
                  <DetailField
                    label={t("fields.principalPayment")}
                    value={formatMoney(
                      instalment.principalPayment,
                      facility.currency,
                      locale,
                    )}
                  />
                  <DetailField
                    label={t("fields.interestPayment")}
                    value={formatMoney(
                      instalment.interestPayment,
                      facility.currency,
                      locale,
                    )}
                  />
                  <DetailField
                    label={t("fields.totalPayment")}
                    value={formatMoney(
                      instalment.totalPayment,
                      facility.currency,
                      locale,
                    )}
                  />
                </DetailGrid>
              </Div>
            )}
          </SectionGroup>

          <SectionGroup
            title={t("postInstalment.accountsSection")}
            subtitle={t("postInstalment.accountsHint")}
          >
            <Div className="grid gap-3 @md:grid-cols-3">
              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("fields.liabilityAccountId")}
                </Span>
                <Select
                  value={liabilityAccountId ?? USE_FACILITY_DEFAULT}
                  onValueChange={(value) =>
                    form.setValue(
                      "liabilityAccountId",
                      value === USE_FACILITY_DEFAULT ? undefined : value,
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger aria-label={t("fields.liabilityAccountId")}>
                    <SelectValue placeholder={t("create.selectAccount")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={USE_FACILITY_DEFAULT}>
                      {savedAccount(record?.liabilityAccountId)}
                    </SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {`${acc.code} · ${acc.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>

              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("fields.interestExpenseAccountId")}
                </Span>
                <Select
                  value={interestExpenseAccountId ?? USE_FACILITY_DEFAULT}
                  onValueChange={(value) =>
                    form.setValue(
                      "interestExpenseAccountId",
                      value === USE_FACILITY_DEFAULT ? undefined : value,
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger
                    aria-label={t("fields.interestExpenseAccountId")}
                  >
                    <SelectValue placeholder={t("create.selectAccount")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={USE_FACILITY_DEFAULT}>
                      {savedAccount(record?.interestExpenseAccountId)}
                    </SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {`${acc.code} · ${acc.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>

              <Div className="flex flex-col gap-1">
                <Span className="text-sm font-medium">
                  {t("fields.cashAccountId")}
                </Span>
                <Select
                  value={cashAccountId ?? USE_FACILITY_DEFAULT}
                  onValueChange={(value) =>
                    form.setValue(
                      "cashAccountId",
                      value === USE_FACILITY_DEFAULT ? undefined : value,
                      { shouldDirty: true, shouldValidate: true },
                    )
                  }
                >
                  <SelectTrigger aria-label={t("fields.cashAccountId")}>
                    <SelectValue placeholder={t("create.selectAccount")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={USE_FACILITY_DEFAULT}>
                      {savedAccount(record?.cashAccountId)}
                    </SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {`${acc.code} · ${acc.name}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
            </Div>
          </SectionGroup>

          <Div className="flex justify-end">
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "postInstalment.submitAction" }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
