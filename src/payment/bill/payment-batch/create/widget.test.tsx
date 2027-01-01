import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, mock, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FormProvider, useForm, useFormContext } from "react-hook-form";

import { PlanStatus } from "../../payment-plan/enum";
import { scopedTranslation } from "../i18n";
import definition, { type PaymentBatchCreateRequestInput } from "./definition";

test("the form ticks what can be paid and names what keeps every other bill back", async () => {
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
    iban: "AT611904300234573201",
    bic: null,
    problems: [],
    batchId: null,
    batchNumber: null,
  };
  const rows = [
    {
      ...bill,
      billId: "due",
      supplierName: "Papier",
      billNumber: "R-42",
      // The pay day is after the discount: the run pays the full 100.
      openAmount: "100.00",
      plannedAmount: "98.00",
      discountAmount: "2.00",
      discountUntil: "2026-12-17",
      manualAmount: false,
    },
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
      iban: null,
      problems: [{ kind: "noAccount", names: [], amount: null }],
    },
    {
      ...bill,
      billId: "own-account",
      supplierName: "Lager",
      billNumber: "R-45",
      problems: [{ kind: "ownAccount", names: [], amount: null }],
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
      <QueryClientProvider client={new QueryClient()}>
        <FormProvider {...form}>
          <PaymentBatchCreateWidget field={definition.POST.fields} />
        </FormProvider>
      </QueryClientProvider>
    );
  }
  const everything = renderToStaticMarkup(<Picker />);
  expect(everything).toContain("Geplant für 17. Dez. 2026");
  // What cannot be paid yet stands apart, each with what solves it.
  expect(everything).toContain("Vorher klären: 2");
  expect(everything).toContain("Bankkonto fehlt.");
  expect(everything).toContain("Bankkonto eintragen");
  expect(everything).toContain("Hier steht dein eigenes Bankkonto.");
  expect(everything).toContain("Rechnungen: 1 · 100,00");

  // Ticked in a list: still only what can really be paid counts.
  const chosen = renderToStaticMarkup(
    <Picker selected={["due", "no-account"]} />,
  );
  expect(chosen).toContain("Rechnungen: 1 · 100,00");
  expect(chosen).toContain("Bankkonto fehlt.");

  const assigned = renderToStaticMarkup(<Picker selected={["assigned"]} />);
  expect(assigned).toContain(
    "Schon in einem anderen Zahlungslauf, deshalb nicht in diesem: 1",
  );
  expect(assigned).toContain("Im Zahlungslauf PAY-2026-0042");
  expect(assigned).toContain("bleibt für diesen Lauf keine übrig");
  // The run is the reason, not the day or a missing account.
  expect(assigned).not.toContain("Bis zu diesem Tag");
  // The other bills stay within reach without being ticked.
  expect(assigned).toContain("Auch schon zahlbar: 1");
});
