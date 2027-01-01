import { expect, mock, test } from "bun:test";
import { RecordPageContext } from "next-vibe/unified-ui/templates/record/page-context";
import { renderToStaticMarkup } from "react-dom/server";

import definition from "./definition";
import { scopedTranslation } from "./i18n";

const { t: text } = scopedTranslation.scopedT("de-DE");
const ADDRESS_MISSING = text("get.widget.addressMissing");

async function renderProfile(address: string | null): Promise<string> {
  const context = {
    ...(await import("next-vibe/unified-ui/_shared/use-widget-context")),
  };
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...context,
    useWidgetValue: () => ({
      id: "company",
      name: "Demo Company",
      type: "enums.companyType.b2b",
      address,
      country: "DE",
      isActive: true,
      createdAt: new Date("2026-01-01"),
    }),
    useWidgetNavigation: () => ({ canGoBack: false }),
    useWidgetTranslation: () => text,
    useWidgetLocale: () => "de-DE",
    useWidgetLogger: () => ({}),
    useWidgetUser: () => ({ roles: [], isPublic: false }),
    useWidgetIsInteractive: () => true,
    useWidgetResponse: () => undefined,
    useWidgetEndpointMutations: () => undefined,
  }));
  void mock.module("next-vibe/unified-ui/hooks/use-api-query", () => ({
    useApiQuery: () => ({}),
  }));
  void mock.module("../../_shared/company-invoice-action", () => ({
    useCompanyInvoiceAction: () => ({}),
  }));

  const { CompanyGetWidget } = await import("./widget");
  return renderToStaticMarkup(
    <RecordPageContext.Provider value={true}>
      <CompanyGetWidget field={definition.GET.fields} />
    </RecordPageContext.Provider>,
  );
}

test("company profile shows a missing business address even when the country is set", async () => {
  const profile = await renderProfile(null);
  expect(profile).toContain("Deutschland");
  expect(profile).toContain(ADDRESS_MISSING);
});

test("company profile shows the stored business address when present", async () => {
  const profile = await renderProfile("Hauptstraße 15, 10115 Berlin");
  expect(profile).toContain("Hauptstraße 15, 10115 Berlin");
  expect(profile).not.toContain(ADDRESS_MISSING);
});

test("the business address precedes work shortcuts in the profile reading order", async () => {
  const profile = await renderProfile(null);
  const address = profile.indexOf(ADDRESS_MISSING);
  const shortcuts = profile.indexOf(text("get.widget.related"));
  expect(address).toBeGreaterThanOrEqual(0);
  expect(shortcuts).toBeGreaterThan(address);
});
