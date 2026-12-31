/**
 * /tools URL state - shared by the SSR loader and the client page so both
 * render the same filtered view.
 */

import { getPreferredName } from "next-vibe/core/core-utils/path";
import type { UiJobId } from "next-vibe/core/definition/endpoints-meta";
import type { HelpGetRequestInput } from "next-vibe/help-tool/definition";
import { isCatalogJob, isSelfCatalogActor } from "next-vibe/help-tool/jobs";
import { parseSidebarPathFromSearch } from "next-vibe/help-tool/sidebar-path";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { isAddressStateKey } from "next-vibe/unified-ui/_shared/address-state";

interface SearchParamsReader {
  get: (name: string) => string | null;
}

type StatsFilter = NonNullable<HelpGetRequestInput["statsFilter"]>;

const STATS_FILTERS: readonly StatsFilter[] = [
  "pinned",
  "allowed",
  "all",
  "web",
  "webPinned",
  "hidden",
  "cliAllowed",
  "mcpPinned",
  "mcpAllowed",
];

function isStatsFilter(value: string | null): value is StatsFilter {
  return STATS_FILTERS.some((filter) => filter === value);
}

function positiveInt(value: string | null): number | undefined {
  if (!value || !/^\d+$/.test(value)) {
    return undefined;
  }
  const n = Number(value);
  return Number.isSafeInteger(n) && n >= 1 ? n : undefined;
}

const FILTER_PARAM_KEYS = [
  // The /tools app the user came from: keeps its top bar on shared tools.
  "app",
  "q",
  "sf",
  "prod",
  "view",
  "inst",
  "p",
  "ps",
  "cat",
  "sub",
  "catalog",
  "shell",
  "job",
  "jobView",
  "lens",
  "palette",
  "paletteQuery",
  "catalogCompanyId",
];

export interface ToolsShellState {
  /** `today` is the app launcher; `legacy` keeps old category/search links. */
  mode: "today" | "you" | "legacy";
  paletteOpen: boolean;
  paletteQuery: string;
  /** Key of the /tools app the user came from (`?app=`). */
  app?: string;
  catalogCompanyId?: string;
}

export function parseToolsShellState(
  search: SearchParamsReader,
  canPreview = true,
): ToolsShellState {
  const shell = search.get("shell");
  const filter = search.get("sf");
  const legacyView =
    (canPreview && !!search.get("inst")) ||
    parseSidebarPathFromSearch(search).length > 0 ||
    !!search.get("q") ||
    search.get("catalog") === "all" ||
    (isStatsFilter(filter) && filter !== "webPinned") ||
    positiveInt(search.get("p")) !== undefined ||
    positiveInt(search.get("ps")) !== undefined;
  const mode =
    shell === "you" || shell === "menu"
      ? "you"
      : legacyView
        ? "legacy"
        : "today";
  const paletteOpen = search.get("palette") === "1";
  const catalogCompanyId = search.get("catalogCompanyId");
  return {
    mode,
    paletteOpen,
    paletteQuery: paletteOpen ? (search.get("paletteQuery") ?? "") : "",
    app: search.get("app") ?? undefined,
    ...(catalogCompanyId ? { catalogCompanyId } : {}),
  };
}

/**
 * Retired Library links (`?shell=library`, `?shell=today`, `?job=`,
 * `?jobView=`). The page rewrites them once: a job view opens its tool, a job
 * opens the app that owns most of its tools, anything else is the launcher.
 */
export interface LegacyLibraryLink {
  job?: UiJobId;
  tool?: string;
}

export function parseLegacyLibraryLink(
  search: SearchParamsReader,
): LegacyLibraryLink | undefined {
  const shell = search.get("shell");
  const job = search.get("job");
  const jobView = search.get("jobView");
  if (
    shell !== "library" &&
    shell !== "today" &&
    job === null &&
    jobView === null
  ) {
    return undefined;
  }
  // Library view ids were `<route>` or `<route>:<saved view>`.
  const tool = jobView?.split(":")[0]?.trim();
  return {
    job: job && isCatalogJob(job) ? job : undefined,
    tool: tool || undefined,
  };
}

export function clearLegacyLibraryLink(search: URLSearchParams): void {
  search.delete("job");
  search.delete("jobView");
  if (search.get("shell") === "library" || search.get("shell") === "today") {
    search.delete("shell");
  }
}

export function clearToolsPalette(search: URLSearchParams): void {
  search.delete("palette");
  search.delete("paletteQuery");
}

export function toolAliasFromPathname(pathname: string): string {
  const segments = pathname.split("/");
  const mount = segments.indexOf("tools");
  const alias =
    mount === -1
      ? ""
      : segments
          .slice(mount + 1)
          .join("/")
          .replace(/\/+$/, "");
  try {
    return decodeURI(alias);
  } catch {
    return alias;
  }
}

export function matchesDirectoryPath(pathname: string, alias: string): boolean {
  const segment = toolAliasFromPathname(pathname);
  return (
    !!segment &&
    getPreferredName(segment.replaceAll("/", "_")) === getPreferredName(alias)
  );
}

export function copyCatalogSearchParams(
  source: URLSearchParams,
): URLSearchParams {
  const filters = new URLSearchParams();
  for (const key of FILTER_PARAM_KEYS) {
    const value = source.get(key);
    if (value !== null) {
      filters.set(key, value);
    }
  }
  return filters;
}

export function copyToolDestinationSearchParams(
  source: URLSearchParams,
): URLSearchParams {
  const params = copyCatalogSearchParams(source);
  clearToolsPalette(params);
  return params;
}

export function withEndpointSearchParams(
  source: URLSearchParams,
  args: Record<string, string>,
  closePalette = false,
): URLSearchParams {
  const params = closePalette
    ? copyToolDestinationSearchParams(source)
    : copyCatalogSearchParams(source);
  for (const [key, value] of Object.entries(args)) {
    params.set(`arg.${key}`, value);
  }
  return params;
}

export function readEndpointSearchParams(
  source: URLSearchParams,
): Record<string, string> {
  return Object.fromEntries(
    [...source].flatMap(([key, value]): [string, string][] => {
      if (key.startsWith("arg.")) {
        return [[key.slice(4), value]];
      }
      // Accept links already shared with bare endpoint arguments.
      return FILTER_PARAM_KEYS.includes(key) ||
        isAddressStateKey(key) ||
        !key ||
        source.has(`arg.${key}`)
        ? []
        : [[key, value]];
    }),
  );
}

function defaultCatalogFilter(
  search: SearchParamsReader,
  canPreview = true,
): StatsFilter {
  if (canPreview && search.get("inst")) {
    return "all";
  }
  const [category] = parseSidebarPathFromSearch(search);
  return category || search.get("q") || search.get("catalog") === "all"
    ? "web"
    : "webPinned";
}

export function writeCatalogFilter(
  search: URLSearchParams,
  filter: StatsFilter | undefined,
): void {
  if (
    filter &&
    (filter !== "webPinned" || filter !== defaultCatalogFilter(search))
  ) {
    search.set("sf", filter);
  } else {
    search.delete("sf");
  }
}

export function parseToolsInitialState(
  searchParams: SearchParamsReader,
  canPreview = true,
): Partial<HelpGetRequestInput> {
  const state: Partial<HelpGetRequestInput> = {
    statsFilter: defaultCatalogFilter(searchParams, canPreview),
    catalogNavigation: true,
  };

  const q = searchParams.get("q");
  if (q) {
    state.query = q;
  }

  const sf = searchParams.get("sf");
  if (isStatsFilter(sf)) {
    state.statsFilter = sf;
  }

  if (searchParams.get("prod") === "1") {
    state.includeProdOnly = true;
  }

  const view = searchParams.get("view");
  if (
    canPreview &&
    (view === UserPermissionRole.PUBLIC || view === UserPermissionRole.CUSTOMER)
  ) {
    state.viewAsRole = view;
  }

  const inst = searchParams.get("inst");
  if (canPreview && inst) {
    state.instanceId = inst;
  }

  const [category, subCategory] = parseSidebarPathFromSearch(searchParams);
  if (category) {
    state.category = category;
    state.subCategory = subCategory;
  }

  const page = positiveInt(searchParams.get("p"));
  if (page) {
    state.page = page;
  }

  const pageSize = positiveInt(searchParams.get("ps"));
  if (pageSize && pageSize <= 1000) {
    state.pageSize = pageSize;
  }

  return state;
}

/** Keep the server load and the browser's first directory query equivalent. */
export function parseToolsPageState(
  search: SearchParamsReader,
  user: JwtPayloadType,
  toolPath?: string,
  workspaceCompanyId?: string,
  workspaceCompanies?: readonly { id: string }[] | null,
): Partial<HelpGetRequestInput> {
  const canPreview =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const state = parseToolsInitialState(search, canPreview);
  const shell = parseToolsShellState(search, canPreview);
  const companyId =
    workspaceCompanies?.find(({ id }) => id === shell.catalogCompanyId)?.id ??
    workspaceCompanyId;
  if (
    !toolPath &&
    isSelfCatalogActor(user, companyId !== undefined) &&
    shell.mode === "today"
  ) {
    state.includeAccountPlan = true;
  }
  if (companyId && !user.isPublic && !state.viewAsRole && !state.instanceId) {
    state.catalogCompanyId = companyId;
  }
  return state;
}
