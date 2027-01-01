import { expect, test } from "bun:test";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { endpointsMeta as de } from "@/generated/endpoints/meta/de";
import { endpointsMeta as en } from "@/generated/endpoints/meta/en";
import { endpointsMeta as es } from "@/generated/endpoints/meta/es";
import { endpointsMeta as fr } from "@/generated/endpoints/meta/fr";
import { endpointsMeta as hi } from "@/generated/endpoints/meta/hi";
import { endpointsMeta as id } from "@/generated/endpoints/meta/id";
import { endpointsMeta as it } from "@/generated/endpoints/meta/it";
import { endpointsMeta as pl } from "@/generated/endpoints/meta/pl";
import { endpointsMeta as pt } from "@/generated/endpoints/meta/pt";
import { endpointsMeta as sk } from "@/generated/endpoints/meta/sk";

import { isToolDiscoverable } from "../../agent/chat/settings/tool-preferences";
import type { EndpointMeta } from "../../core/definition/endpoints-meta";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import { buildLibraryCatalog } from "../admin-catalog-model";
import { classifyAdminCatalog } from "../admin-classification";
import { scopeToolsPageCatalog } from "../jobs";
import type { LibraryCatalog } from "../library/schema";
import { filterMetaForUser } from "../repository/meta-filter";
import { scopedTranslation } from "./i18n";
import {
  paletteToolDescription,
  paletteToolTitle,
  parseSearch,
  rankTools,
} from "./model";
import { paletteToolTarget, resolveRecordTargets } from "./record-targets";

const admin: JwtPayloadType = {
  id: "palette-test-admin",
  leadId: "palette-test-lead",
  isPublic: false,
  roles: [UserPermissionRole.ADMIN, UserPermissionRole.CUSTOMER],
};
const company = "e1a34a97-dfeb-4a46-8b49-2dd1aac257a1";
const categoryNavigation = new Map(
  CATEGORY_REGISTRY.map(({ key, navigation }) => [key, navigation]),
);

function catalogFor(
  definitions: EndpointMeta[],
  locale: CountryLanguage,
  actor: JwtPayloadType = admin,
  companyId?: string,
  hidden: readonly string[] = [],
): LibraryCatalog {
  const permitted = filterMetaForUser(
    scopeToolsPageCatalog(definitions, actor),
    Platform.NEXT_PAGE,
    actor,
  );
  const classified =
    !actor.isPublic && actor.roles.includes(UserPermissionRole.ADMIN)
    ? classifyAdminCatalog(permitted, CATEGORY_REGISTRY)
    : permitted;
  const visibleTools = classified.filter(
    (tool) =>
      !hidden.includes(tool.toolName) &&
      isToolDiscoverable(tool, categoryNavigation.get(tool.category), "web"),
  );
  return buildLibraryCatalog({
    visibleTools,
    categories: CATEGORY_REGISTRY,
    user: actor,
    companyId,
    locale,
  });
}

function results(
  catalog: LibraryCatalog,
  locale: CountryLanguage,
  query: string,
) {
  const { t } = scopedTranslation.scopedT(locale);
  const search = parseSearch(query);
  const recordTargets = resolveRecordTargets(catalog);
  return rankTools(
    catalog.entries,
    search,
    {
      customer: t("terms.customer"),
      refund: t("terms.refund"),
      bookBill: t("terms.bookBill"),
    },
    new Map(),
  ).flatMap((entry) => {
    const target = paletteToolTarget(entry, catalog, recordTargets, false);
    return target
      ? [
          {
            route: entry.route,
            title: paletteToolTitle(entry, search.text),
            description: paletteToolDescription(entry),
            target,
          },
        ]
      : [];
  });
}

const taskQueries = [
  [
    "error-logs",
    "error logs",
    "Error Logs",
    "Fehlerprotokolle",
    "Fehlerprotokolle",
  ],
  ["users-list", "users", "Users", "Benutzer", "Nutzer"],
  [
    "grant-credits",
    "grant credits",
    "Grant credits",
    "Guthaben gutschreiben",
    "Guthaben gutschreiben",
  ],
  ["coa-balance-sheet", "balance sheet", "Balance Sheet", "Bilanz", "Bilanz"],
  [
    "coa-profit-loss",
    "profit and loss",
    "Profit and loss",
    "GuV",
    "Gewinn- und Verlustrechnung",
  ],
  [
    "payment-invoice-list",
    "invoices",
    "Customer invoices",
    "Rechnungen",
    "Ausgangsrechnungen",
  ],
  [
    "tax-vat-return",
    "VAT return",
    "VAT return",
    "Umsatzsteuervoranmeldung",
    "Umsatzsteuer",
  ],
  ["leads-list", "leads", "Leads", "Leads", "Leads"],
  [
    "models",
    "model catalog",
    "Model catalog",
    "Modellkatalog",
    "Modellkatalog",
  ],
  [
    "campaign-stats",
    "email campaigns",
    "Email campaigns",
    "E-Mail-Kampagnen",
    "E-Mail-Kampagnen",
  ],
  ["task-list", "cron tasks", "Scheduled jobs", "Cron-Aufgaben", "Geplante Aufgaben"],
  [
    "agent-list",
    "coding agents",
    "AI agents",
    "Coding-Agenten",
    "KI-Agenten",
  ],
  [
    "remote-connections",
    "remote connections",
    "Remote connections",
    "Remote-Verbindungen",
    "Remote-Verbindungen",
  ],
  [
    "payment-processor",
    "payments",
    "Payments and transactions",
    "Zahlungen",
    "Zahlungen und Transaktionen",
  ],
  ["whop-catalog-sync", "WhoP", "Whop catalog", "Whop", "Whop-Katalog"],
  [
    "referral/admin/payouts/GET",
    "referral payouts",
    "Referral payouts",
    "Partnerauszahlungen",
    "Partnerauszahlungen",
  ],
  [
    "vibe-sense-graphs",
    "analytics graphs",
    "Analytics graphs",
    "Analysegraphen",
    "Analysegraphen",
  ],
] as const;

test("the 17 English and German task queries show the expected first result and display label", () => {
  const english = catalogFor(en, "en-US", admin, company);
  const german = catalogFor(de, "de-DE", admin, company);
  for (const [route, enQuery, enTitle, deQuery, deTitle] of taskQueries) {
    expect(results(english, "en-US", enQuery)[0], enQuery).toMatchObject({
      route,
      title: enTitle,
    });
    expect(results(german, "de-DE", deQuery)[0], deQuery).toMatchObject({
      route,
      title: deTitle,
    });
  }
  expect(
    results(german, "de-DE", "Bilanz und GuV")
      .slice(0, 2)
      .map(({ route }) => route)
      .toSorted(),
  ).toEqual(["coa-balance-sheet", "coa-profit-loss"]);
  expect(results(english, "en-US", "Whop catalog")[0]?.route).toBe(
    "whop-catalog-sync",
  );
  expect(results(german, "de-DE", "Whop-Katalog")[0]?.route).toBe(
    "whop-catalog-sync",
  );
  expect(results(english, "en-US", "Whop payments")[0]?.route).toBe(
    "payment-processor",
  );
  expect(results(german, "de-DE", "Whop-Zahlungen")[0]?.route).toBe(
    "payment-processor",
  );
});

test("plain words and German terms find the task in an English workspace", () => {
  const english = catalogFor(en, "en-US", admin, company);
  const first = (query: string): string | undefined =>
    results(english, "en-US", query)[0]?.route;
  expect({
    vat: first("Umsatzsteuervoranmeldung"),
    bank: first("Kontoumsätze"),
    bookBank: first("book bank line"),
    cancelled: first("who cancelled"),
    kuendigung: first("Kündigungen"),
    modelPrice: first("model price"),
  }).toEqual({
    vat: "tax-vat-return",
    bank: "bank-statement-lines",
    bookBank: "bank-statement-lines",
    cancelled: "subscription-admin-list",
    kuendigung: "subscription-admin-list",
    modelPrice: "models",
  });
});

test("everyday words for the own company and its people find the right page first", () => {
  const german = catalogFor(de, "de-DE", admin, company);
  const english = catalogFor(en, "en-US", admin, company);
  const first = [
    results(german, "de-DE", "Firma")[0]?.route,
    results(german, "de-DE", "Mitarbeiter einladen")[0]?.route,
    results(german, "de-DE", "Zugriff")[0]?.route,
    results(english, "en-US", "my company")[0]?.route,
    results(english, "en-US", "invite employee")[0]?.route,
  ];
  expect(first).toEqual([
    "companies/[companyId]/get/GET",
    "company-members-list",
    "company-members-list",
    "companies/[companyId]/get/GET",
    "company-members-list",
  ]);
});

test("the readable web label separates admin actions, verification and personal views", () => {
  const english = catalogFor(en, "en-US", admin, company);
  const german = catalogFor(de, "de-DE", admin, company);
  expect(results(english, "en-US", "grant credits")[0]?.target).toMatchObject({
    destination: { route: "grant-credits" },
  });
  expect(results(german, "de-DE", "Credits vergeben")[0]?.target).toMatchObject(
    {
      destination: { route: "grant-credits" },
    },
  );
  const labels = [
    [
      "verify-credit-grant",
      "Verify credit grant",
      "Empfänger für Gutschrift prüfen",
    ],
    ["payment/GET", "My payments", "Meine Zahlungen"],
    [
      "email-campaigns",
      "Send due campaign emails",
      "Fällige Kampagnen-Mails senden",
    ],
    [
      "leads/campaigns/email-campaigns/GET",
      "Campaign send settings",
      "Versandeinstellungen für Kampagnen",
    ],
    ["error-logs-series", "Error trend", "Fehlerverlauf"],
  ] as const;
  for (const [route, englishTitle, germanTitle] of labels) {
    expect(
      english.entries.find((entry) => entry.route === route)?.title,
      route,
    ).toBe(englishTitle);
    expect(
      german.entries.find((entry) => entry.route === route)?.title,
      route,
    ).toBe(germanTitle);
  }
  expect(results(english, "en-US", "coding agents")[0]?.description).toBe(
    "List active and saved agents.",
  );
  for (const { description } of results(english, "en-US", "coding agents")) {
    expect(description ?? "").not.toMatch(/--[a-z]|\bCLI\b|\w+=true/iu);
  }
});

test("user creation, provider scans and referral payout variants use distinct labels", () => {
  const english = catalogFor(en, "en-US", admin, company);
  const german = catalogFor(de, "de-DE", admin, company);
  const userResults = results(english, "en-US", "users");
  expect(userResults[0]?.route).toBe("users-list");
  const accountAction = userResults.findIndex(
    ({ route }) => route === "users-create",
  );
  const counts = userResults.findIndex(
    ({ route }) => route === "users-active-total",
  );
  expect(accountAction).toBeGreaterThan(0);
  expect(counts).toBeGreaterThan(accountAction);
  expect(results(english, "en-US", "Users Active Total")[0]?.route).toBe(
    "users-active-total",
  );
  expect(results(german, "de-DE", "Nutzer")[0]?.route).toBe("users-list");
  expect(results(german, "de-DE", "Benutzer erstellen")[0]).toMatchObject({
    route: "users-create",
    title: "App-Konto erstellen",
  });
  expect(results(german, "de-DE", "Linux Benutzer erstellen")[0]).toMatchObject(
    {
      route: "ssh/linux/users/create/POST",
      title: "Linux-Benutzer anlegen",
    },
  );
  const alternatives = [
    [
      "model-catalog-scan",
      "Provider scan results",
      "Ergebnisse der Anbieterprüfung",
    ],
    ["model-catalog-scan-run", "Scan model providers", "Modellanbieter prüfen"],
    [
      "referrals-payouts",
      "Referral payout trend",
      "Verlauf der Partnerauszahlungen",
    ],
    [
      "referral/payout/GET",
      "My referral earnings and payouts",
      "Meine Empfehlungsprovisionen",
    ],
    [
      "referral/payout/POST",
      "Request my referral payout",
      "Meine Provision auszahlen lassen",
    ],
  ] as const;
  for (const [route, englishTitle, germanTitle] of alternatives) {
    expect(
      english.entries.find((entry) => entry.route === route)?.title,
      route,
    ).toBe(englishTitle);
    expect(
      german.entries.find((entry) => entry.route === route)?.title,
      route,
    ).toBe(germanTitle);
  }
});

test("supports local phrases and diacritics in the other eight generated catalogs", () => {
  const localizedCases: readonly (readonly [
    EndpointMeta[],
    CountryLanguage,
    string,
    string,
  ])[] = [
    [pl, "pl-PL", "Rachunek zysków i strat", "coa-profit-loss"],
    [es, "es-ES", "Autoliquidación del IVA", "tax-vat-return"],
    [fr, "fr-FR", "Campagnes par e-mail", "campaign-stats"],
    [it, "it-IT", "Stato patrimoniale", "coa-balance-sheet"],
    [sk, "sk-SK", "Priznanie k DPH", "tax-vat-return"],
    [hi, "hi-IN", "क्रेडिट दें", "grant-credits"],
    [pt, "pt-BR", "Demonstraçao de resultados", "coa-profit-loss"],
    [id, "id-ID", "Pencairan komisi referral", "referral/admin/payouts/GET"],
  ];
  for (const [definitions, locale, query, route] of localizedCases) {
    const catalog = catalogFor(definitions, locale, admin, company);
    expect(results(catalog, locale, query)[0]?.route, query).toBe(route);
  }
});

test("ranks typos, and looks up secondary and canonical aliases on real entries", () => {
  const english = catalogFor(en, "en-US", admin, company);
  const german = catalogFor(de, "de-DE", admin, company);
  expect(results(english, "en-US", "emaill campagns")[0]?.route).toBe(
    "campaign-stats",
  );
  expect(results(english, "en-US", "grant credtis")[0]?.route).toBe(
    "grant-credits",
  );
  expect(results(english, "en-US", "coding-agent-list")[0]?.route).toBe(
    "agent-list",
  );
  expect(results(german, "de-DE", "Fehlreprotokolle")[0]?.route).toBe(
    "error-logs",
  );
  expect(
    results(german, "de-DE", "Logo").some(({ title }) => /\blogs?\b/iu.test(title)),
  ).toBe(false);

  const codingAgent = en.find(
    ({ toolName }) => toolName === "agent-list",
  );
  expect(codingAgent?.aliases).toContain("coding-agent-list");
  expect(
    english.entries.find(({ route }) => route === "agent-list")
      ?.synonyms,
  ).toContain("coding agents");

  const canonicalCatalog = catalogFor(
    en.map((tool) =>
      tool === codingAgent
        ? { ...tool, toolName: "vibe_agent_ai-stream_run_list_POST" }
        : tool,
    ),
    "en-US",
    admin,
    company,
  );
  expect(results(canonicalCatalog, "en-US", "coding agents")[0]?.route).toBe(
    "vibe/agent/ai-stream/run/list/POST",
  );
});

test("only ranks authorized, visible and openable destinations in the selected company", () => {
  const adminCatalog = catalogFor(en, "en-US", admin, company);
  expect(results(adminCatalog, "en-US", "invoices")[0]?.target).toEqual({
    destination: {
      route: "payment-invoice-list",
      args: { companyId: company },
    },
  });
  expect(
    results(adminCatalog, "en-US", "payment-invoice-get")[0]?.target,
  ).toEqual({
    pickerRoute: "payment-invoice-get",
  });
  expect(results(adminCatalog, "en-US", "users")[0]?.target).toMatchObject({
    destination: { route: "users-list" },
  });
  const unbound = catalogFor(en, "en-US", admin);
  for (const route of [
    "coa-balance-sheet",
    "coa-profit-loss",
    "payment-invoice-list",
    "tax-vat-return",
  ]) {
    expect(unbound.entries.some((entry) => entry.route === route)).toBe(false);
  }

  const hidden = catalogFor(en, "en-US", admin, company, [
    "payment-invoice-list",
    "error-logs",
    "whop-catalog-sync",
  ]);
  expect(
    results(hidden, "en-US", "error logs").some(
      ({ route }) => route === "error-logs",
    ),
  ).toBe(false);
  expect(
    results(hidden, "en-US", "Whop catalog").some(
      ({ route }) => route === "whop-catalog-sync",
    ),
  ).toBe(false);
  expect(results(hidden, "en-US", "Whop")[0]?.route).toBe("payment-processor");
  expect(
    results(hidden, "en-US", "payment-invoice-get").some(
      ({ route }) => route === "payment-invoice-get",
    ),
  ).toBe(false);

  const self = catalogFor(
    en,
    "en-US",
    { ...admin, roles: [UserPermissionRole.CUSTOMER] },
    company,
  );
  expect(self.entries.some(({ scope }) => scope === "company")).toBe(false);
  for (const [route, query] of taskQueries) {
    if (route === "models") {
      continue;
    }
    expect(
      results(self, "en-US", query).some((entry) => entry.route === route),
      query,
    ).toBe(false);
  }
});
