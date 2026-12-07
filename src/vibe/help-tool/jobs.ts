import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";

import { isToolDiscoverable } from "../agent/chat/settings/tool-preferences";
import type { EndpointMeta, UiJobId } from "../core/definition/endpoints-meta";
import { Methods } from "../core/definition/enums";
import type { CountryLanguage } from "../core/i18n/core/config";
import { permissionsRegistry } from "../core/permissions/registry";
import type { JwtPayloadType } from "../identity/auth/types";
import { UserPermissionRole } from "../identity/roles/enum";
import { Platform } from "../platforms/platforms";
import type { IconKey } from "../unified-ui/widgets/form-fields/icon-field/icons";
import { getAdminToolRole, hasUiPathParameter } from "./admin-classification";
import type { CategoryDefinitionSerialized } from "./category-types";
import { scopedTranslation } from "./jobs/i18n";
import {
  isLibraryEntry,
  type LibraryCatalogEntry,
  libraryPageHref,
} from "./library/schema";
import { type ResolvedUiMeta, resolveUiMeta } from "./ui-meta";

const jobIcons: Record<UiJobId, IconKey> = {
  operations: "settings",
  "help-customer": "users",
  "close-month": "book-open",
  "get-paid": "wallet",
  grow: "trending-up",
  "ai-media": "sparkles",
  "pay-bills": "receipt",
  "my-account": "user",
};

export function isCatalogJob(value: string): value is UiJobId {
  return Object.hasOwn(jobIcons, value);
}

export const CATALOG_JOB_IDS = Object.keys(jobIcons).filter(isCatalogJob);

export function catalogJobs(locale: CountryLanguage): {
  id: UiJobId;
  icon: IconKey;
  name: string;
  question: string;
}[] {
  const { t } = scopedTranslation.scopedT(locale);
  return CATALOG_JOB_IDS.map((id) => ({
    id,
    icon: jobIcons[id],
    name: t(`${id}.name`),
    question: t(`${id}.question`),
  }));
}

export function countCatalogJobs(
  entries: readonly { job?: UiJobId }[],
): ReadonlyMap<UiJobId, number> {
  const counts = new Map<UiJobId, number>(CATALOG_JOB_IDS.map((id) => [id, 0]));
  for (const { job } of entries) {
    if (job) {
      counts.set(job, (counts.get(job) ?? 0) + 1);
    }
  }
  return counts;
}

/** Use one control per destination and prefer the direct list to its picker aliases. */
export function groupDirectoryTools(
  entries: readonly LibraryCatalogEntry[],
  locale: CountryLanguage,
): ReadonlyMap<UiJobId, LibraryCatalogEntry[]> {
  const tools = entries.filter(isLibraryEntry);
  const directRoutes = new Set(
    tools.filter(({ picker }) => !picker).map(({ route }) => route),
  );
  const destinations = new Set<string>();
  return Map.groupBy(
    tools.filter((entry) => {
      const href = libraryPageHref(entry, locale);
      if (!href && entry.picker && directRoutes.has(entry.picker.route)) {
        return false;
      }
      const destination = href ?? entry.picker?.route ?? entry.route;
      if (destinations.has(destination)) {
        return false;
      }
      destinations.add(destination);
      return true;
    }),
    (entry) => entry.job,
  );
}

const hiddenHighlightRoutes = new Set([
  "whop-catalog-sync",
  "model-catalog-scan",
  "cortex-tree",
]);

export function isTopLevelHighlightEntry(entry: LibraryCatalogEntry): boolean {
  if (entry.kind === "action" && entry.recordOf !== undefined) {
    return false;
  }
  return !hiddenHighlightRoutes.has(entry.route);
}

/** Use the authorized landing order for the job preview and shortcuts. */
export function directoryShortcuts(
  tools: readonly LibraryCatalogEntry[],
  limit: number,
): LibraryCatalogEntry[] {
  const candidates = tools.filter(isTopLevelHighlightEntry);
  const pool = candidates.length ? candidates : tools;
  const declared = pool.filter(
    ({ directoryPriority }) => directoryPriority !== undefined,
  );
  const titles = new Set<string>();
  return (declared.length ? declared : pool)
    .filter(({ title }) => {
      if (titles.has(title)) {
        return false;
      }
      titles.add(title);
      return true;
    })
    .slice(0, limit);
}

/** Partition every tool in a job into reconciled sub-groups summing exactly to tools.length. */
export function jobSubgroups(
  tools: readonly LibraryCatalogEntry[],
  maxDisplayed = 4,
): {
  groups: { label: string; count: number }[];
  remainder: number;
  total: number;
} {
  const counts = new Map<string, number>();
  for (const entry of tools) {
    const label = entry.categoryLabel;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const sorted = [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .toSorted(
      (left, right) =>
        right.count - left.count || left.label.localeCompare(right.label),
    );
  const groups = sorted.slice(0, maxDisplayed);
  const displayed = groups.reduce((sum, group) => sum + group.count, 0);
  return {
    groups,
    remainder: tools.length - displayed,
    total: tools.length,
  };
}

export function isSelfCatalogActor(
  user: JwtPayloadType,
  hasCompany = false,
): boolean {
  return (
    !hasCompany &&
    !user.isPublic &&
    !user.roles.includes(UserPermissionRole.ADMIN) &&
    !user.roles.includes(UserPermissionRole.PARTNER_ADMIN) &&
    !user.roles.includes(UserPermissionRole.PARTNER_EMPLOYEE)
  );
}

export function isPublicPlatformRead(
  endpoint: EndpointMeta,
  user: JwtPayloadType,
  navigation?: CategoryDefinitionSerialized["navigation"],
): boolean {
  return (
    endpoint.method === Methods.GET &&
    endpoint.ui?.scope === "platform" &&
    endpoint.ui.kind !== "action" &&
    !endpoint.uiHints?.companyInput &&
    !endpoint.credits &&
    !endpoint.requiresConfirmation &&
    !hasUiPathParameter(endpoint.path) &&
    getAdminToolRole(endpoint) === "destination" &&
    endpoint.allowedRoles.includes(UserPermissionRole.PUBLIC) &&
    isToolDiscoverable(endpoint, navigation, "web") &&
    permissionsRegistry.checkPlatformAccess(
      endpoint.allowedRoles,
      Platform.NEXT_PAGE,
    ).allowed &&
    permissionsRegistry.checkRolePermission(
      endpoint.allowedRoles,
      undefined,
      user,
      Platform.NEXT_PAGE,
    )
  );
}

/** Scope the Tools page before applying its pinned, hidden and detail filters. */
export function scopeToolsPageCatalog(
  entries: EndpointMeta[],
  user: JwtPayloadType,
  companyRole?: typeof CompanyMemberRoleValue,
): EndpointMeta[] {
  if (user.isPublic || !user.id) {
    return [];
  }
  if (!isSelfCatalogActor(user)) {
    return entries;
  }
  return entries.filter((entry) => {
    const { scope } = resolveUiMeta(entry);
    return (
      scope === "self" ||
      isPublicPlatformRead(entry, user) ||
      (scope === "company" &&
        companyRole !== undefined &&
        (entry.method === Methods.GET ||
          (companyRole !== CompanyMemberRole.VIEWER &&
            (companyRole !== CompanyMemberRole.MEMBER ||
              entry.category === "pos"))))
    );
  });
}

/** Call on endpoints already authorized for the current web actor. */
export function catalogJobMeta(
  endpoint: EndpointMeta,
  category:
    | Pick<CategoryDefinitionSerialized, "job" | "space" | "navigation">
    | undefined,
  user: JwtPayloadType,
  hasAuthorizedCompany: boolean,
): ResolvedUiMeta | undefined {
  if (user.isPublic || !user.id) {
    return undefined;
  }
  const meta = resolveUiMeta(
    endpoint,
    category?.job ? { job: category.job, space: category.space } : undefined,
  );
  if (meta.scope === "company" && !hasAuthorizedCompany) {
    return undefined;
  }
  if (meta.scope === "self") {
    const job = meta.job === "ai-media" ? meta.job : "my-account";
    return { ...meta, job, space: undefined };
  }
  const placement: ResolvedUiMeta =
    meta.job === "my-account"
      ? { ...meta, job: "operations", space: undefined }
      : meta;
  if (
    user.roles.includes(UserPermissionRole.ADMIN) ||
    isPublicPlatformRead(endpoint, user, category?.navigation)
  ) {
    return placement;
  }
  if (meta.scope === "company" && hasAuthorizedCompany) {
    return placement;
  }
  return undefined;
}
