"use client";

import { Div } from "next-vibe/ui/components/div";
import type { StatusPillVariant } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { RecordTrail } from "next-vibe/unified-ui/templates/record/trail";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import {
  SaleStepKind,
  type SaleStepKindDB,
  SaleStepStatus,
  type SaleStepStatusDB,
} from "../enum";
import { scopedTranslation } from "../i18n";
import definition, { type SaleTrailResponseOutput } from "./definition";

const VARIANTS = {
  [SaleStepStatus.RUNNING]: "info",
  [SaleStepStatus.WON]: "success",
  [SaleStepStatus.LOST]: "muted",
  [SaleStepStatus.DRAFT]: "muted",
  [SaleStepStatus.WITH_CUSTOMER]: "info",
  [SaleStepStatus.ACCEPTED]: "success",
  [SaleStepStatus.DECLINED]: "muted",
  [SaleStepStatus.EXPIRED]: "muted",
  [SaleStepStatus.CONFIRMED]: "info",
  [SaleStepStatus.PARTIALLY_DELIVERED]: "warning",
  [SaleStepStatus.DELIVERED]: "success",
  [SaleStepStatus.CANCELLED]: "muted",
  [SaleStepStatus.UNPAID]: "warning",
  [SaleStepStatus.PARTLY_PAID]: "warning",
  [SaleStepStatus.PAID]: "success",
} satisfies Record<(typeof SaleStepStatusDB)[number], StatusPillVariant>;

function TrailSteps({
  steps,
}: {
  steps: SaleTrailResponseOutput["steps"];
}): JSX.Element {
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const { t } = scopedTranslation.scopedT(locale);
  // A delivery lives on its order: no jump to the page already open.
  const here = steps.find(({ current }) => current)?.recordId;
  const open = (step: (typeof steps)[number]): void => {
    switch (step.kind) {
      case SaleStepKind.DEAL:
        void import("@/crm/opportunity/[opportunityId]/get/definition").then(
          (def) =>
            navigation.push(def.default.GET, {
              urlPathParams: { opportunityId: step.recordId },
            }),
        );
        return;
      case SaleStepKind.QUOTE:
        void import("@/payment/estimate/[estimateId]/get/definition").then(
          (def) =>
            navigation.push(def.default.GET, {
              urlPathParams: { estimateId: step.recordId },
            }),
        );
        return;
      case SaleStepKind.INVOICE:
      case SaleStepKind.CREDIT_NOTE:
        void import("@/payment/invoice/[invoiceId]/get/definition").then(
          (def) =>
            navigation.push(def.default.GET, {
              urlPathParams: { invoiceId: step.recordId },
            }),
        );
        return;
      default:
        void import("../order/[orderId]/get/definition").then((def) =>
          navigation.push(def.default.GET, {
            urlPathParams: { orderId: step.recordId },
          }),
        );
    }
  };
  return (
    <RecordTrail
      title={t("saleTrail.widget.heading")}
      steps={steps.map((step) => ({
        id: step.id,
        kind: t(step.kind),
        // A draft has no number yet: its date tells it apart.
        name:
          step.name ||
          (step.date ? formatDocDate(step.date, locale) : t(step.kind)),
        detail:
          step.amount !== null && step.currency
            ? formatMoney(step.amount, step.currency, locale)
            : step.date && step.kind !== SaleStepKind.DEAL
              ? formatDocDate(step.date, locale)
              : undefined,
        status: step.status
          ? { label: t(step.status), variant: VARIANTS[step.status] }
          : undefined,
        current: step.current,
        onClick:
          interactive && step.recordId !== here
            ? (): void => open(step)
            : undefined,
      }))}
    />
  );
}

/**
 * The course of the sale on any of its records. Hidden while the record stands
 * alone, and while the course loads or fails: it only ever adds to the page.
 */
export function SaleTrail({
  recordType,
  recordId,
}: {
  recordType: (typeof SaleStepKindDB)[number];
  recordId: string;
}): JSX.Element | null {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        initialState: { recordType, recordId },
        queryOptions: { enabled: recordId !== "" },
      },
    }),
    [recordType, recordId],
  );
  const steps = useEndpoint(definition, options, logger, user).read?.data
    ?.steps;
  return steps && steps.length > 1 ? <TrailSteps steps={steps} /> : null;
}

export function SaleTrailWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <Div className="@container flex flex-col gap-4">
      <SelectFieldWidget
        fieldName="recordType"
        field={field.children.recordType}
      />
      <TextFieldWidget fieldName="recordId" field={field.children.recordId} />
      <SubmitButtonWidget<typeof definition.GET>
        field={{ text: "saleTrail.titleShort" }}
      />
      {data?.steps ? <TrailSteps steps={data.steps} /> : null}
    </Div>
  );
}
