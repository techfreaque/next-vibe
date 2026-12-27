import type { IconKey } from "../../unified-ui/widgets/form-fields/icon-field/icons";

interface ModuleDefinition {
  icon: IconKey;
  pathPrefixes: readonly string[];
  requires: readonly string[];
  enabledAtSetup?: boolean;
  continuesInBackground?: boolean;
}

/**
 * Paths are the canonical segments carried by both definitions and generated
 * endpoint metadata. Several launcher apps share a definition category, so a
 * category label or alias alone cannot identify a module.
 */
export const installationModules = {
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
    requires: [],
    enabledAtSetup: true,
    continuesInBackground: true,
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
    continuesInBackground: true,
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
    continuesInBackground: true,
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
    continuesInBackground: true,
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
    continuesInBackground: true,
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
    pathPrefixes: ["newsletter", "leads", "lead-magnet", "referral"],
    requires: [],
  },
  support: {
    icon: "help-circle",
    pathPrefixes: ["contact", "messenger"],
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
    ],
    requires: [],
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

export const setupModuleIds = installationModuleIds.filter(
  (id) => catalog[id].enabledAtSetup,
);

const corePrefixes = [
  "analytics/api-reliability",
  "api-keys",
  "browser",
  "companies",
  "credits",
  "desktop",
  "finance",
  "manifest",
  "messenger/system-mailbox/report",
  "newsletter/unsubscribe",
  "notifications",
  "payment",
  "payment/invoice/[invoiceId]/checkout",
  "payment/invoice/[invoiceId]/public-view",
  "seo",
  "ssh",
  "status",
  "subscription",
  "user",
  "users",
  "vibe/agent/coding-agent",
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
