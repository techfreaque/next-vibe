import { expect, mock, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FormProvider, useForm, useFormContext } from "react-hook-form";

import { PlanStatus } from "../../payment-plan/enum";
import { scopedTranslation } from "../i18n";
import definition, { type PaymentBatchCreateRequestInput } from "./definition";

test("the form ticks what is due, asks for a missing account and names the run a bill is in", async () => {
  const { t } = scopedTranslation.scopedT("de-DE");
  const companyId = "fixture-company";
  const bill = {
    vendorId: null,
    approved: true,
    currency: "EUR",
    dueDate: "2026-12-17",
    plannedDate: "2026-12-17",
    plannedAmount: "100.00",
    status: PlanStatus.PLANNED,
    hasIban: true,
    isOwnAccount: false,
    accountSharedWith: null,
    batchId: null,
    batchNumber: null,
  };
  const rows = [
    { ...bill, billId: "due", supplierName: "Papier", billNumber: "R-42", isOwnAccount: true },
    {
      ...bill,
      billId: "assigned",
      supplierName: "Druckerei",
      billNumber: "R-43",
      status: PlanStatus.IN_BATCH,
      batchId: "run",
      batchNumber: "PAY-2026-0042",
    },
    {
      ...bill,
      billId: "no-account",
      supplierName: "Büro",
      billNumber: "R-44",
      dueDate: null,
      hasIban: false,
    },
  ];
  const context = {
    ...(await import("next-vibe/unified-ui/_shared/use-widget-context")),
  };
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...context,
    useWidgetContext: () => ({ t, endpoint: definition.POST }),
    useWidgetValue: () => undefined,
    useWidgetResponse: () => undefined,
    useWidgetForm: useFormContext,
    useWidgetNavigation: () => ({ canGoBack: false, current: undefined }),
    useWidgetTranslation: () => t,
    useWidgetLocale: () => "de-DE",
    useWidgetLogger: () => ({}),
    useWidgetUser: () => ({ roles: [], isPublic: false }),
    useWidgetIsInteractive: () => true,
    useWidgetOnSubmit: () => undefined,
    useWidgetIsSubmitting: () => false,
    useWidgetPlatform: () => "web",
    useWidgetResponseOnly: () => false,
    useWidgetDisabled: () => false,
    useIsMcp: () => false,
  }));
  void mock.module("../../payment-plan/shared/use-open-bills", () => ({
    useOpenBills: (requestedCompanyId: string, enabled: boolean) =>
      enabled && requestedCompanyId === companyId
        ? {
            rows,
            today: "2026-12-20",
            companyCurrency: "EUR",
            canManage: true,
            payingIban: "DE89370400440532013000",
          }
        : undefined,
  }));

  const { PaymentBatchCreateWidget } = await import("./widget");
  function Picker({ selected }: { selected?: string[] }) {
    const form = useForm<PaymentBatchCreateRequestInput>({
      defaultValues: {
        companyId,
        requestedExecutionDate: "2026-12-20",
        selectedBillIds: selected,
      },
    });
    return (
      <FormProvider {...form}>
        <PaymentBatchCreateWidget field={definition.POST.fields} />
      </FormProvider>
    );
  }
  const everything = renderToStaticMarkup(<Picker />);
  expect(everything).toContain("Geplant für 17. Dez. 2026");
  expect(everything).toContain("Für Papier ist dein eigenes Bankkonto hinterlegt");
  expect(everything).toContain("Keine Fälligkeit hinterlegt");
  expect(everything).toContain("Nicht dabei: 1");
  // Due and with an account: ticked. Without an account it waits for a tick.
  expect(everything).toContain("Rechnungen: 1 · 100,00");

  // Bills somebody ticked in a list stay ticked and ask for what is missing.
  const chosen = renderToStaticMarkup(
    <Picker selected={["due", "no-account"]} />,
  );
  expect(chosen).toContain("Rechnungen: 2 · 200,00");
  expect(chosen).toContain("Für Büro ist kein Bankkonto hinterlegt");

  const assigned = renderToStaticMarkup(<Picker selected={["assigned"]} />);
  expect(assigned).toContain("Schon in Zahlungslauf PAY-2026-0042");
});
