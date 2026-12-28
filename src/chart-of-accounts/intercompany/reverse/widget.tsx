"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useId } from "react";

import {
  useToolCompanyId,
  useWorkspaceCompany,
} from "@/companies/_shared/workspace-company-context";

import listDefinition from "../list/definition";
import type definition from "./definition";

export function IntercompanyReverseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const c = field.children;
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  // This form asks for no company, so the page does not hand one down.
  const toolCompanyId = useToolCompanyId();
  const workspaceCompanyId = useWorkspaceCompany()?.active?.id;
  const companyId = toolCompanyId ?? workspaceCompanyId;
  const chosenId = form?.watch("transactionId");
  const whichId = useId();
  const listed = useApiQuery({
    endpoint: listDefinition.GET,
    requestData: { companyId: companyId ?? "" },
    options: { enabled: interactive && Boolean(companyId) && !data },
    logger,
    user,
  }).data?.transactions;
  const open = (listed ?? []).filter((row) => !row.reversed);
  const chosen = listed?.find((row) => row.id === chosenId);
  const nothingOpen =
    interactive && !data && !chosenId && listed && open.length === 0;
  const labelOf = (row: (typeof open)[number]): string =>
    [
      formatDocDate(row.date, locale),
      row.partnerName,
      formatMoney(row.amount, row.currency, locale),
      row.description,
    ].join(", ");
  return (
    <AdminForm
      width="wide"
      title={t("reverse.title")}
      description={t("reverse.description")}
      primaryAction={
        nothingOpen ? undefined : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "reverse.submit", variant: "destructive" }}
          />
        )
      }
      saved={data !== undefined}
      result={
        data ? (
          <ResultBanner variant="success" title={t("list.reversed")}>
            <DetailGrid columns={2}>
              <DetailField
                label={t("post.companyEntry")}
                value={data.companyEntryNumber}
              />
              <DetailField
                label={t("post.partnerEntry")}
                value={data.partnerEntryNumber}
              />
            </DetailGrid>
          </ResultBanner>
        ) : undefined
      }
    >
      {nothingOpen ? (
        <EmptyBlock
          title={t("reverse.noneTitle")}
          message={t("reverse.noneBody")}
        />
      ) : (
        <AdminFormSection title={t("reverse.titleShort")} columns={2}>
          {interactive && listed ? (
            <Div className="flex min-w-0 flex-col gap-1.5">
              <Label htmlFor={whichId}>{t("reverse.which")}</Label>
              <Select
                value={chosenId}
                onValueChange={(value: string) =>
                  form?.setValue("transactionId", value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger id={whichId}>
                  <SelectValue placeholder={t("reverse.choose")}>
                    {chosen ? labelOf(chosen) : undefined}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {open.map((row) => (
                    <SelectItem key={row.id} value={row.id}>
                      {labelOf(row)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
          ) : (
            <UuidFieldWidget
              fieldName="transactionId"
              field={c.transactionId}
            />
          )}
          <TextFieldWidget fieldName="date" field={c.date} />
        </AdminFormSection>
      )}
    </AdminForm>
  );
}
