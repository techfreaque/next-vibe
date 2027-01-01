"use client";

import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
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
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import { TimeOffUnit } from "../../../enum";
import { HrActionPage } from "../../../shared/action-page";
import { useAmountLabel } from "../../../shared/widget-parts";
import balanceDefinition from "../../balance/definition";
import type definition from "./definition";

export function AllocationCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const amount = useAmountLabel();
  const companyId = useToolCompanyId();
  const c = field.children;
  const saved = data?.allocation;
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const employeeId = form?.watch("employeeId") ?? "";
  const typeId = form?.watch("typeId");
  const year = form?.watch("year");
  const carryFromYear = form?.watch("carryFromYear");
  const carried =
    carryFromYear === undefined
      ? undefined
      : { year: String(carryFromYear), next: String(year) };
  const { data: balances } = useApiQuery({
    endpoint: balanceDefinition.GET,
    requestData: { employeeId, year },
    options: {
      enabled: interactive && !saved && employeeId !== "" && Boolean(typeId),
    },
    logger,
    user,
  });
  const openEmployee = (employee: string): void => {
    void import("../../../employee/[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { employeeId: employee },
      }),
    );
  };
  const selected = balances?.balances.find((row) => row.typeId === typeId);
  const label =
    selected?.unit === TimeOffUnit.DAYS
      ? "enums.timeOffUnit.days"
      : selected?.unit === TimeOffUnit.HOURS
        ? "enums.timeOffUnit.hours"
        : c.amount.label;

  return (
    <HrActionPage
      title={
        carried
          ? t("allocationCreate.carry.title", { year: carried.year })
          : t("allocationCreate.title")
      }
      consequence={
        carried ? t("allocationCreate.carry.help", carried) : undefined
      }
      description={
        saved && !carried
          ? `${saved.employeeName} · ${saved.typeName} ${saved.year}: ${amount(saved.amount, saved.unit)}`
          : (saved ?? selected)
            ? `${(saved ?? selected)?.employeeName} · ${(saved ?? selected)?.typeName}`
            : t("allocationCreate.description")
      }
      submit={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
      done={data !== undefined}
      doneTitle={
        saved && carried
          ? t("allocationCreate.carry.done", {
              amount: amount(saved.amount, saved.unit),
              ...carried,
            })
          : t("allocationCreate.success.title")
      }
      doneMessage={t("allocationCreate.success.description")}
      doneAction={
        saved && {
          label: t("balance.titleShort"),
          onClick: () =>
            navigation.push(balanceDefinition.GET, {
              data: { companyId, year: saved.year },
            }),
        }
      }
      doneSecondaryAction={
        saved && {
          label: t("widget.openEmployee"),
          onClick: () => openEmployee(saved.employeeId),
        }
      }
    >
      <EntityPickerFieldWidget fieldName="employeeId" field={c.employeeId} />
      <EntityPickerFieldWidget fieldName="typeId" field={c.typeId} />
      <NumberFieldWidget
        fieldName="year"
        field={withValue(c.year, undefined, null)}
      />
      <NumberFieldWidget
        fieldName="amount"
        field={{
          ...withValue(c.amount, undefined, null),
          label,
          description: selected ? undefined : c.amount.description,
        }}
      />
      <TextFieldWidget
        fieldName="note"
        field={withValue(c.note, undefined, null)}
      />
    </HrActionPage>
  );
}
