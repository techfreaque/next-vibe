import type { IconKey } from "../../unified-ui/widgets/form-fields/icon-field/icons";
import { matchesPagePath } from "../site/page-path";

interface ModuleDefinition {
  icon: IconKey;
  pathPrefixes: readonly string[];
  requires: readonly string[];
  /** On in a new installation whose owner chooses nothing. */
  enabledAtSetup?: boolean;
  /** Reaches past the app. Screens show `modules.<id>.danger` before it is on. */
  dangerous?: boolean;
  /** What the makers of a site sell themselves. No setup template ticks it. */
  ownBusiness?: boolean;
  /** Table whose rows prove that people already used the installation. */
  usedTable?: string;
  /** Its pages, each with everything below it. Without a locale. */
  pages?: readonly string[];
  /** Where its pages lead while it is off. Without one they do not exist. */
  pagesOffTo?: string;
  /**
   * Pages ("/...") and endpoints that work without an account, by the secret
   * in their link. While the module is on they stay open without a website.
   */
  guestLinks?: readonly string[];
}

/**
 * Paths are the canonical segments carried by both definitions and generated
 * endpoint metadata. Several launcher apps share a definition category, so a
 * category label or alias alone cannot identify a module.
 */
export const installationModules = {
  /**
   * The public site and everything a visitor without an account can use.
   * Off: guests reach only `guestLinks`, see permissions/registry.ts and
   * platforms/web/middleware/closed-website.ts.
   */
  website: {
    icon: "globe",
    pathPrefixes: [
      "diary.xml",
      "llms-full.txt",
      "llms.txt",
      "models-changelog.xml",
      "refused.png",
      "sitemap.xml",
      "user/public/signup",
      "vibe/agent/chat/moderation",
      "vibe/agent/refusal-index",
      "vibe/agent/skills/moderation",
    ],
    pages: [
      "/",
      "/creator",
      "/docs",
      "/models",
      "/status",
      "/story",
      "/track",
      "/user/signup",
    ],
    pagesOffTo: "/threads/private/new",
    requires: [],
    enabledAtSetup: true,
  },
  /**
   * People buy credits. Off: they use the limits an administrator sets and
   * ask for more. Cancelling a plan that still runs stays possible.
   */
  creditSales: {
    icon: "coins",
    pathPrefixes: [
      "credits/analytics/margin",
      "credits/purchase",
      "subscription/company",
      "subscription/create",
      "subscription/provider-switch",
      "subscription/update",
    ],
    pages: ["/pricing", "/subscription", "/tools/credits", "/user/referral"],
    pagesOffTo: "/user/limits",
    ownBusiness: true,
    usedTable: "payment_transactions",
    requires: [],
  },
  invoicing: {
    icon: "receipt",
    pathPrefixes: [
      "contacts",
      "payment/invoice",
      "payment/estimate",
      "payment/credit-note",
      "payment/credit-control",
      "payment/payment-terms",
      "payment/customer-notice",
    ],
    pages: ["/invoice", "/quote"],
    guestLinks: [
      "/invoice/[invoiceId]",
      "/quote/[estimateId]",
      "payment/estimate/[estimateId]/public-accept",
      "payment/estimate/[estimateId]/public-decline",
      "payment/estimate/[estimateId]/public-view",
      "payment/invoice/[invoiceId]/public-view",
    ],
    requires: [],
    enabledAtSetup: true,
  },
  purchasing: {
    icon: "shopping-bag",
    pathPrefixes: [
      "purchasing",
      "expenses",
      "finance/supplier-evidence",
      "payment/bill",
      "payment/vendor-credit",
    ],
    requires: [],
    enabledAtSetup: true,
  },
  accounting: {
    icon: "book-open",
    pathPrefixes: [
      "chart-of-accounts",
      "tax",
      "tax-records",
      "payment/accounting",
      "finance/accounting-import",
      "finance/opening-balance",
      "finance/payroll-import",
      "finance/audit-controls",
      "finance/document-archive",
    ],
    requires: [],
  },
  bank: {
    icon: "wallet",
    pathPrefixes: [
      "finance/bank",
      "finance/bank-connections",
      "finance/cash-book",
      "finance/treasury",
      "payment/offsetting",
      "payment/direct-debit",
    ],
    requires: [],
    enabledAtSetup: true,
  },
  stock: {
    icon: "package",
    pathPrefixes: ["inventory", "products"],
    requires: [],
  },
  pointOfSale: {
    icon: "shopping-cart",
    pathPrefixes: ["pos"],
    requires: ["stock"],
  },
  projects: {
    icon: "briefcase",
    pathPrefixes: ["projects"],
    requires: [],
  },
  people: {
    icon: "users",
    pathPrefixes: ["hr"],
    requires: [],
  },
  assets: {
    icon: "archive",
    pathPrefixes: ["assets"],
    requires: [],
  },
  sales: {
    icon: "handshake",
    pathPrefixes: ["crm", "sales", "contracts"],
    requires: ["invoicing"],
  },
  marketing: {
    icon: "megaphone",
    pathPrefixes: ["leads", "lead-magnet", "referral", "social"],
    requires: [],
  },
  /** Every mail with an unsubscribe link, and the way to unsubscribe. */
  newsletter: {
    icon: "send",
    pathPrefixes: ["newsletter", "leads/campaigns", "leads/lifecycle"],
    pages: ["/story/newsletter"],
    guestLinks: [
      "/story/newsletter/unsubscribe",
      "/story/newsletter/unsubscribe/[email]",
      "newsletter/unsubscribe",
      "newsletter/unsubscribe/oneclick/[token]",
    ],
    requires: [],
  },
  support: {
    icon: "help-circle",
    pathPrefixes: ["contact", "messenger"],
    pages: ["/user/support"],
    guestLinks: [
      "/user/support/[ticketId]",
      "contact/tickets/[ticketId]",
      "contact/tickets/[ticketId]/reply",
      "contact/tickets/[ticketId]/resolve",
    ],
    requires: [],
  },
  documents: {
    icon: "folder",
    pathPrefixes: ["documents"],
    requires: [],
  },
  ai: {
    icon: "bot",
    pathPrefixes: ["vibe/agent", "skill", "v1"],
    requires: [],
    enabledAtSetup: true,
  },
  reports: {
    icon: "bar-chart-2",
    pathPrefixes: [
      "analytics",
      "vibe/dataflow",
      "finance/budgets",
      "finance/cash-forecast",
      "finance/ledger-trends",
      "finance/monthly-profit",
      "payment/dashboard",
      "payment/figures",
    ],
    requires: [],
  },
  browser: {
    icon: "globe",
    pathPrefixes: ["browser"],
    requires: ["ai"],
    dangerous: true,
  },
  desktop: {
    icon: "monitor",
    pathPrefixes: ["desktop"],
    requires: ["ai"],
    dangerous: true,
  },
  vibewerkCloud: {
    icon: "cloud",
    pathPrefixes: ["vibewerk/cloud"],
    ownBusiness: true,
    requires: ["invoicing"],
  },
} satisfies Record<string, ModuleDefinition>;

export type InstallationModuleId = keyof typeof installationModules;
export type EndpointModuleId = InstallationModuleId | "core";

const catalog: Readonly<Record<InstallationModuleId, ModuleDefinition>> =
  installationModules;

export function isInstallationModuleId(id: string): id is InstallationModuleId {
  return Object.hasOwn(catalog, id);
}

export const installationModuleIds = Object.keys(catalog).filter(
  isInstallationModuleId,
);

type DangerousModuleId = {
  [Id in InstallationModuleId]: (typeof installationModules)[Id] extends {
    dangerous: true;
  }
    ? Id
    : never;
}[InstallationModuleId];

export function isDangerousModule(
  id: InstallationModuleId,
): id is DangerousModuleId {
  return catalog[id].dangerous === true;
}

/** A template never ticks what reaches past the app or sells our own services. */
export function isTemplateModule(id: InstallationModuleId): boolean {
  return !catalog[id].dangerous && !catalog[id].ownBusiness;
}

export const setupModuleIds = installationModuleIds.filter(
  (id) => catalog[id].enabledAtSetup,
);

export const usedTables = installationModuleIds.flatMap(
  (id) => catalog[id].usedTable ?? [],
);

const corePrefixes = [
  "analytics/api-reliability",
  "api-keys",
  "companies",
  "credits",
  "finance",
  "manifest",
  "messenger/system-mailbox/report",
  "notifications",
  "payment",
  "payment/invoice/[invoiceId]/checkout",
  "seo",
  "ssh",
  "status",
  "subscription",
  "user",
  "users",
  "vibe/agent/ai-stream/run",
  "vibe/agent/usage-meter",
  "vibe/agent/usage-policy",
  "vibe/core",
  "vibe/database",
  "vibe/env",
  "vibe/execute-tool",
  "vibe/help-tool",
  "vibe/logger",
  "vibe/platforms",
  "vibe/realtime",
  "vibe/remote-connection",
  "vibe/tasks",
  "vibe/tooling",
];

/** The way in, and the page for addresses that do not exist. */
const coreGuestLinks = [
  "/not-found",
  "/user/login",
  "/user/reset-password",
  "/user/reset-password/[token]",
  "user/public/login",
  "user/public/login/options",
  "user/public/reset-password/confirm",
  "user/public/reset-password/request",
  "user/public/reset-password/validate",
];

const guestLinks: readonly string[] = [
  ...coreGuestLinks,
  ...installationModuleIds.flatMap((id) => catalog[id].guestLinks ?? []),
];

const guestPages = guestLinks.filter((link) => link.startsWith("/"));

/** Endpoints a guest can call while the website is off. */
export const guestEndpoints: ReadonlySet<string> = new Set(
  guestLinks.filter((link) => !link.startsWith("/")),
);

/** Longest matching prefix owns the endpoint. There is no catch-all prefix. */
export const endpointModuleAssignments: ReadonlyArray<
  readonly [prefix: string, id: EndpointModuleId]
> = [
  ...corePrefixes.map((prefix): readonly [string, EndpointModuleId] => [
    prefix,
    "core",
  ]),
  ...installationModuleIds.flatMap((id) =>
    catalog[id].pathPrefixes.map(
      (prefix): readonly [string, EndpointModuleId] => [prefix, id],
    ),
  ),
];

const moduleByPathPrefix = new Map(endpointModuleAssignments);

export function getEndpointModule(
  path: readonly string[],
): EndpointModuleId | undefined {
  let prefix = path.join("/");
  while (prefix) {
    const moduleId = moduleByPathPrefix.get(prefix);
    if (moduleId !== undefined) {
      return moduleId;
    }
    const separator = prefix.lastIndexOf("/");
    prefix = separator < 0 ? "" : prefix.slice(0, separator);
  }
  return undefined;
}

const modulePages = installationModuleIds
  .flatMap((id) => (catalog[id].pages ?? []).map((page) => ({ id, page })))
  .toSorted((a, b) => b.page.length - a.page.length);

/** Like endpoints: the longest address wins. Undefined: a page of the core. */
export function getPageModule(page: string): InstallationModuleId | undefined {
  return modulePages.find(
    ({ page: own }) =>
      page === own || (own !== "/" && page.startsWith(`${own}/`)),
  )?.id;
}

export function pagesOffTo(id: InstallationModuleId): string {
  return catalog[id].pagesOffTo ?? "/not-found";
}

/** Whether `page` works without an account while the website is off. */
export function isGuestPage(page: string): boolean {
  return guestPages.some((pattern) => matchesPagePath(pattern, page));
}

/** Whether `layout` is around a page that works without an account. */
export function isAroundGuestPage(layout: string): boolean {
  return (
    layout === "/" || guestPages.some((page) => page.startsWith(`${layout}/`))
  );
}

/** Modules the pages of a folder in `src/_pages` cannot work without. */
const pageFolders: Readonly<Record<string, readonly InstallationModuleId[]>> = {
  "(account)": ["support"],
  "(ai)": ["ai"],
  "(invoices)": ["invoicing", "documents"],
  "(newsletter)": ["newsletter"],
  "(shop)": ["creditSales", "marketing"],
};

export function pageFolderRequirements(
  folder: string,
): readonly InstallationModuleId[] {
  return pageFolders[folder] ?? [];
}

export function moduleRequirements(
  id: InstallationModuleId,
): InstallationModuleId[] {
  return catalog[id].requires.filter(isInstallationModuleId);
}

export function enableModuleRequirements(
  ids: readonly InstallationModuleId[],
): InstallationModuleId[] {
  const enabled = new Set(ids);
  for (const id of enabled) {
    for (const dependency of moduleRequirements(id)) {
      enabled.add(dependency);
    }
  }
  return installationModuleIds.filter((id) => enabled.has(id));
}

export function planModuleChange(
  enabledIds: readonly InstallationModuleId[],
  moduleId: InstallationModuleId,
  enable: boolean,
): { enabled: InstallationModuleId[]; affected: InstallationModuleId[] } {
  if (enable) {
    const enabled = enableModuleRequirements([...enabledIds, moduleId]);
    return {
      enabled,
      affected: enabled.filter(
        (id) => id !== moduleId && !enabledIds.includes(id),
      ),
    };
  }

  const disabled = new Set([moduleId]);
  for (const id of disabled) {
    for (const dependent of enabledIds) {
      if (moduleRequirements(dependent).includes(id)) {
        disabled.add(dependent);
      }
    }
  }
  return {
    enabled: enabledIds.filter((id) => !disabled.has(id)),
    affected: enabledIds.filter((id) => id !== moduleId && disabled.has(id)),
  };
}
