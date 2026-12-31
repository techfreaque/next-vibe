import { expect, mock, test } from "bun:test";
import { success } from "next-vibe/core/route/response.schema";
import { renderToStaticMarkup } from "react-dom/server";
import { FormProvider, useForm, useFormContext } from "react-hook-form";

import { scopedTranslation } from "../i18n";
import definition, { type PaymentBatchCreateRequestInput } from "./definition";

test("the draft picker shows each bill's due date and existing run assignment", async () => {
  const { t } = scopedTranslation.scopedT("de-DE");
  const companyId = "fixture-company";
  const bills = [
    {
      id: "assigned",
      companyId,
      supplierName: "Papierlieferant",
      billNumber: "R-42",
      dueDate: new Date("2026-12-16T23:00:00Z"),
      currency: "EUR",
      openAmount: 100,
    },
    {
      id: "unassigned",
      companyId,
      supplierName: "Bürobedarf",
      billNumber: "R-43",
      dueDate: null,
      currency: "EUR",
      openAmount: 50,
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
    useWidgetNavigation: () => ({ canGoBack: false }),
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
  void mock.module("next-vibe/unified-ui/hooks/use-endpoint", () => ({
    useEndpoint: () => ({
      read: { data: { bills }, response: success({ bills }) },
    }),
  }));
  void mock.module("../../payment-plan/shared/use-open-bills", () => ({
    useOpenBills: (requestedCompanyId: string, enabled: boolean) => ({
      rows: enabled && requestedCompanyId === companyId
          ? [
              {
                billId: "assigned",
                dueDate: "2026-12-17",
                batchNumber: "PAY-2026-0042",
              },
            ]
        : [],
    }),
  }));

  const { PaymentBatchCreateWidget } = await import("./widget");
  function Picker() {
    const form = useForm<PaymentBatchCreateRequestInput>({
      defaultValues: { companyId },
    });
    return (
      <FormProvider {...form}>
        <PaymentBatchCreateWidget field={definition.POST.fields} />
      </FormProvider>
    );
  }
  const picker = renderToStaticMarkup(<Picker />);
  expect(picker).toContain("Fällig am 17. Dez. 2026");
  expect(picker).toContain("Schon in Zahlungslauf PAY-2026-0042");
  expect(picker).toContain("Keine Fälligkeit hinterlegt");
});
