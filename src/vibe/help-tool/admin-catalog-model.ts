import type { CompanyMemberRoleValue } from "@/companies/enum";

import {
  getPreferredName,
  pathSegmentsToToolName,
} from "../core/core-utils/path";
import type { EndpointMeta } from "../core/definition/endpoints-meta";
import type { CountryLanguage } from "../core/i18n/core/config";
import type { JwtPayloadType } from "../identity/auth/types";
import { Platform } from "../platforms/platforms";
import { getAdminToolRole } from "./admin-classification";
import type {
  AdminGroup,
  CategoryDefinitionSerialized,
} from "./category-types";
import {
  catalogJobMeta,
  countCatalogJobs,
  isPublicPlatformRead,
  isSelfCatalogActor,
} from "./jobs";
import { scopedTranslation as libraryTranslation } from "./library/i18n";
import {
  isLibraryEntry,
  type LibraryCatalog,
  type LibraryCatalogEntry,
} from "./library/schema";
import { categoryLabel, localizedLabel } from "./localized-label";
import { getLegacyRecordPicker } from "./palette/record-targets";
import { indexCatalogSearchMetadata } from "./repository/catalog-search";
import { getMetaPlatforms } from "./repository/meta-filter";

function isReadOnlyAnalyticsMetric(tool: EndpointMeta): boolean {
  if (tool.path.includes("data-sources")) {
    return true;
  }
  return (
    tool.path[0] === "analytics" &&
    (tool.path[1] === "indicators" ||
      tool.path[1] === "evaluators" ||
      tool.path[1] === "transformers")
  );
}

const customerCreationOrder: readonly string[] = [
  "generate_image",
  "upscale_image",
  "generate_video",
  "generate_music",
  "text-to-speech",
  "generate_sound_effect",
  "transcribe_audio",
];

function customerCreationRank(entry: LibraryCatalogEntry): number {
  if (entry.job !== "ai-media" || entry.scope !== "self") {
    return Number.MAX_SAFE_INTEGER;
  }
  const index = customerCreationOrder.indexOf(entry.route);
  return index >= 0 ? index : customerCreationOrder.length;
}

/** Project the visible, already authorized web tools into their job workspaces. */
export function buildLibraryCatalog({
  visibleTools,
  categories,
  user,
  companyId: requestedCompanyId,
  companyRole,
  locale,
}: {
  visibleTools: readonly EndpointMeta[];
  categories: readonly CategoryDefinitionSerialized[];
  user: JwtPayloadType;
  companyId?: string;
  companyRole?: typeof CompanyMemberRoleValue;
  locale: CountryLanguage;
}): LibraryCatalog {
  const { t: libraryT } = libraryTranslation.scopedT(locale);
  const companyId =
    !isSelfCatalogActor(user) || companyRole !== undefined
      ? requestedCompanyId
      : undefined;
  const selfOnly = isSelfCatalogActor(user, companyId !== undefined);
  const registry = new Map(
    categories
      .toSorted(
        (left, right) =>
          left.order - right.order || left.key.localeCompare(right.key),
      )
      .map((category, order) => [
        category.key,
        {
          category,
          order,
          landing: [
            ...(category.landing?.destinations ?? []),
            ...(category.landing?.actions ?? []),
          ],
        },
      ]),
  );
  const { searchTerms, toolCopy } = indexCatalogSearchMetadata(
    categories,
    locale,
  );
  const direct = new Map<string, string>();
  const placements = new Map<string, LibraryCatalogEntry>();
  const landings = new Map<
    string,
    { order: number; position: number; primaryCount: number }
  >();
  const reads = new Set<string>();
  for (const tool of visibleTools) {
    const route = sidebarToolRoute(tool);
    const registered = registry.get(tool.category);
    const category = registered?.category;
    const legacy = getLegacyRecordPicker(route);
    const scopedTool =
      legacy && !tool.ui?.scope && tool.path.includes(`[${legacy.recordParam}]`)
        ? { ...tool, ui: { ...tool.ui, scope: legacy.scope } }
        : tool;
    const meta = catalogJobMeta(
      scopedTool,
      category,
      user,
      companyId !== undefined,
    );
    if (
      !meta ||
      (tool.path.includes("[companyId]") && meta.scope !== "company")
    ) {
      continue;
    }
    const aliasKeys = new Set(
      [
        tool.toolName,
        pathSegmentsToToolName(tool.path, tool.method),
        ...tool.aliases,
      ].map(getPreferredName),
    );
    const position =
      registered?.landing.findIndex((alias) =>
        aliasKeys.has(getPreferredName(alias)),
      ) ?? -1;
    const belongsToJob =
      category?.job === meta.job ||
      tool.ui?.job === meta.job ||
      meta.scope === "self";
    if (registered && belongsToJob && position >= 0) {
      landings.set(route, {
        order: registered.order,
        position,
        primaryCount: registered.category.landing?.primaryCount ?? 1,
      });
    }
    if (tool.method === "GET") {
      reads.add(route);
    }
    const landingAlias = registered?.landing[position];
    const directoryLabels = landingAlias
      ? category?.landing?.destinationDescriptions?.[landingAlias]
      : undefined;
    const directorySection = category?.subcategories?.[tool.subCategory];
    const sectionLabel = directorySection
      ? (localizedLabel(directorySection.labels, locale) ??
        directorySection.label)
      : undefined;
    const synonyms = [
      ...new Set(
        [...aliasKeys].flatMap((alias) => searchTerms.get(alias) ?? []),
      ),
    ];
    const copy = [...aliasKeys]
      .map((alias) => toolCopy.get(alias))
      .find(Boolean);
    if (
      tool.method === "GET" &&
      tool.path.every((part) => !part.startsWith("[") || part === "[companyId]")
    ) {
      for (const id of [route, tool.toolName, ...tool.aliases]) {
        direct.set(id, route);
      }
    }
    const toolPlatforms = getMetaPlatforms(tool.allowedRoles);
    const surfaces: ("web" | "cli" | "mcp" | "ai")[] = [];
    if (toolPlatforms.includes(Platform.NEXT_PAGE)) {
      surfaces.push("web");
    }
    if (toolPlatforms.includes(Platform.CLI)) {
      surfaces.push("cli");
    }
    if (toolPlatforms.includes(Platform.MCP)) {
      surfaces.push("mcp");
    }
    if (toolPlatforms.includes(Platform.AI)) {
      surfaces.push("ai");
    }
    const cliCommand = surfaces.includes("cli")
      ? (tool.aliases[0] ?? tool.toolName)
      : undefined;
    const kind =
      meta.kind === "action" &&
      (tool.method === "GET" || isReadOnlyAnalyticsMetric(tool))
        ? "report"
        : meta.kind;
    placements.set(route, {
      route,
      aliases: tool.aliases.length ? [...tool.aliases] : undefined,
      keywords: tool.tags.length ? [...tool.tags] : undefined,
      synonyms: synonyms.length ? synonyms : undefined,
      developerTool: getAdminToolRole(tool) === "developer" ? true : undefined,
      title: copy?.title ?? (tool.titleShort || tool.title),
      fullTitle:
        !copy &&
        !meta.webPage &&
        tool.titleShort &&
        tool.titleShort !== tool.title
          ? tool.title
          : undefined,
      description: copy?.description ?? tool.description,
      categoryLabel:
        (category?.job !== meta.job ? sectionLabel : undefined) ??
        (meta.job === "operations" && category?.job === "my-account"
          ? libraryT("accountAccess")
          : categoryLabel(tool.category, locale, category)),
      sectionLabel,
      category: tool.category,
      subCategory: tool.subCategory || undefined,
      directoryDescription:
        copy?.description ??
        (directoryLabels ? localizedLabel(directoryLabels, locale) : undefined),
      kind,
      job: meta.job,
      scope: meta.scope,
      publicPlatformRead: isPublicPlatformRead(tool, user, category?.navigation)
        ? true
        : undefined,
      webPage: meta.webPage,
      space: meta.space,
      recordOf: meta.recordOf,
      surfaces: surfaces.length ? surfaces : undefined,
      cliCommand,
    });
  }

  const entries = new Map<string, LibraryCatalogEntry>();
  for (const tool of visibleTools) {
    const route = sidebarToolRoute(tool);
    const entry = placements.get(route);
    if (!entry || entries.has(route)) {
      continue;
    }
    const recordParams = tool.path.filter(
      (part) => part.startsWith("[") && part !== "[companyId]",
    );
    if (recordParams.length === 0) {
      entries.set(route, entry);
      continue;
    }
    const [parameter] = recordParams;
    if (
      (entry.kind !== "record" && entry.kind !== "action") ||
      recordParams.length !== 1 ||
      !parameter ||
      !/^\[[A-Za-z]\w*\]$/u.test(parameter)
    ) {
      continue;
    }
    const recordParam = parameter.slice(1, -1);
    const legacy = getLegacyRecordPicker(route);
    const declared = registry.get(tool.category)?.category.recordSearch;
    const adapter =
      legacy?.recordParam === recordParam && legacy.scope === entry.scope
        ? { route: legacy.route, field: legacy.field }
        : undefined;
    const target =
      adapter ??
      (declared && entry.recordOf
        ? { route: declared.alias, field: declared.field }
        : undefined);
    const pickerRoute = target && direct.get(target.route);
    const picker = pickerRoute && placements.get(pickerRoute);
    if (
      target &&
      picker &&
      picker.scope === entry.scope &&
      (adapter || picker.recordOf === entry.recordOf)
    ) {
      entries.set(route, {
        ...entry,
        picker: { route: picker.route, field: target.field, recordParam },
      });
    }
  }
  // Keep the leading destinations from each category together before filling
  // the remaining shortcuts in rounds.
  const lanes = Map.groupBy(
    [...entries.values()].flatMap((entry) => {
      const landing = landings.get(entry.route);
      return landing && isLibraryEntry(entry) ? [{ entry, ...landing }] : [];
    }),
    ({ entry, order }) => `${entry.job}/${order}`,
  );
  const priorities = new Map<string, number>();
  const span = Math.max(
    1,
    ...categories.map(({ landing }) => landing?.primaryCount ?? 1),
  );
  for (const lane of lanes.values()) {
    lane
      .toSorted((left, right) => left.position - right.position)
      .forEach(({ entry, order, primaryCount }, index) => {
        const primary = index < primaryCount;
        const round = primary ? 0 : index - primaryCount + 1;
        priorities.set(
          entry.route,
          (round * registry.size + order) * span + (primary ? index : 0),
        );
      });
  }
  const catalogEntries = [...entries.values()]
    .map((entry) => ({
      ...entry,
      directoryPriority: priorities.get(entry.route),
    }))
    .toSorted((left, right) => {
      const priorityDiff =
        (left.directoryPriority ?? Number.MAX_SAFE_INTEGER) -
        (right.directoryPriority ?? Number.MAX_SAFE_INTEGER);
      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      if (selfOnly) {
        const publicDiff =
          Number(Boolean(left.publicPlatformRead)) -
          Number(Boolean(right.publicPlatformRead));
        if (publicDiff !== 0) {
          return publicDiff;
        }
        const creationDiff =
          customerCreationRank(left) - customerCreationRank(right);
        if (creationDiff !== 0) {
          return creationDiff;
        }
      }
      return (
        Number(reads.has(right.route)) - Number(reads.has(left.route)) ||
        left.title.localeCompare(right.title, locale)
      );
    });
  const counts = countCatalogJobs(catalogEntries.filter(isLibraryEntry));
  return {
    companyId,
    selfOnly,
    jobs: [...counts].flatMap(([id, count]) =>
      count > 0 ? [{ id, count }] : [],
    ),
    entries: catalogEntries,
  };
}

export function buildAdminCatalogDestinations(
  webCatalog: readonly EndpointMeta[],
  visibleTools?: ReadonlySet<string>,
): Record<string, { category: string; subCategory?: string; title?: string }> {
  return Object.fromEntries(
    webCatalog.flatMap((tool) => {
      const canonical = sidebarToolRoute(tool);
      return [
        tool.toolName,
        ...tool.aliases,
        [...tool.path, tool.method].join("/"),
      ].map((route) => [
        route,
        {
          category: tool.category,
          subCategory: tool.subCategory || undefined,
          // Issue display metadata only for the canonical URL. Hidden tools remain available through authorized deep links.
          title:
            route === canonical &&
            (visibleTools?.has(tool.toolName) ?? !tool.admin?.hidden) &&
            !tool.path.some((segment) => segment.startsWith("["))
              ? tool.titleShort || tool.title
              : undefined,
        },
      ]);
    }),
  );
}

function isUnboundAdminMutation(tool: EndpointMeta): boolean {
  return (
    tool.method === "POST" &&
    tool.category !== "accountSettings" &&
    !tool.path.some((segment) => segment.startsWith("["))
  );
}

function isLandingCreation(tool: EndpointMeta): boolean {
  return isUnboundAdminMutation(tool) && getAdminToolRole(tool) === "create";
}

function isCompanyLandingMutation(tool: EndpointMeta): boolean {
  return (
    tool.method === "POST" &&
    tool.category !== "accountSettings" &&
    tool.path.filter((segment) => segment.startsWith("[")).join("/") ===
      "[companyId]"
  );
}

export function getAdminCategoryLandings(
  categories: readonly CategoryDefinitionSerialized[],
  webCatalog: readonly EndpointMeta[],
  locale: CountryLanguage = "en-US",
): Record<
  string,
  {
    description?: string;
    heading?: string;
    actions: { alias: string; title: string }[];
    contextualActions?: boolean;
    overview?: { alias: string; scope: "platform" | "company" };
    summary?: {
      alias: string;
      scope: "platform" | "company";
      args?: Record<string, string>;
      home?: boolean;
      homeArgs?: Record<string, string>;
      progressive?: boolean;
    };
    destinations: AdminLandingLink[];
    createActions: AdminLandingLink[];
    automations: AdminLandingLink[];
    automationCount: number;
    developerCount: number;
  }
> {
  const workspaceTools = webCatalog.filter(
    (tool) => tool.navigation?.web ?? !tool.admin?.hidden,
  );
  const destinations = new Map(
    workspaceTools.flatMap((tool) =>
      [tool.toolName, ...tool.aliases].map((alias) => [alias, tool] as const),
    ),
  );
  const visibleCategories = new Set(
    workspaceTools.map(({ category }) => category),
  );
  const links = (
    aliases: readonly string[],
    landing?: CategoryDefinitionSerialized["landing"],
  ): AdminLandingLink[] => {
    const seenTools = new Set<EndpointMeta>();
    const seenTitles = new Set<string>();
    return aliases.flatMap((alias) => {
      const tool = destinations.get(alias);
      const title = tool?.titleShort || tool?.title;
      if (!tool || !title || seenTools.has(tool) || seenTitles.has(title)) {
        return [];
      }
      seenTools.add(tool);
      seenTitles.add(title);
      const labels = landing?.destinationDescriptions?.[alias];
      const description = labels && localizedLabel(labels, locale);
      return [description ? { alias, title, description } : { alias, title }];
    });
  };
  const byCategory = new Map(
    categories.map((category) => [category.key, category]),
  );
  function allowedReport<T extends { alias: string }>(
    request: T | undefined,
  ): T | undefined {
    const tool = request && destinations.get(request.alias);
    return tool?.method === "GET" &&
      !tool.path.some((segment) => segment.startsWith("["))
      ? request
      : undefined;
  }
  return Object.fromEntries(
    [...visibleCategories].map((key) => {
      const { landing, descriptions, createActions, defaultEntryAlias } =
        byCategory.get(key) ?? {};
      const categoryTools = workspaceTools.filter(
        ({ category }) => category === key,
      );
      const roleLinks = (role: ReturnType<typeof getAdminToolRole>): string[] =>
        categoryTools
          .filter((tool) => getAdminToolRole(tool) === role)
          .map(({ toolName }) => toolName);
      const overview = allowedReport(landing?.overview);
      const summary = allowedReport(landing?.summary);
      const contextualActions = landing?.contextualActions;
      const ownedCreations = links(
        (createActions ?? []).filter((alias) => {
          const tool = destinations.get(alias);
          return !!tool && tool.category === key && isLandingCreation(tool);
        }),
      );
      const actionLinks = links(
        (landing?.actions ?? []).filter((alias) => {
          const tool = destinations.get(alias);
          return (
            !!tool &&
            (isLandingCreation(tool) ||
              (contextualActions &&
                getAdminToolRole(tool) === "record" &&
                ((tool.category === key && isUnboundAdminMutation(tool)) ||
                  (overview?.scope === "company" &&
                    isCompanyLandingMutation(tool)))))
          );
        }),
      );
      const actions = contextualActions
        ? actionLinks
        : actionLinks.length
          ? actionLinks.slice(0, 3)
          : ownedCreations.slice(0, 1);
      const embeddedSummary = summary && destinations.get(summary.alias);
      const description = descriptions && localizedLabel(descriptions, locale);
      const reportLinks =
        summary && overview && summary.alias !== overview.alias
          ? [overview.alias]
          : [];
      const isDestination = (alias: string): boolean => {
        const tool = destinations.get(alias);
        return (
          !!tool &&
          tool !== embeddedSummary &&
          tool.method === "GET" &&
          getAdminToolRole(tool) === "destination"
        );
      };
      const declaredDestinations = [
        ...reportLinks,
        ...(landing?.destinations ?? []),
        ...(landing?.actions ?? []),
      ].filter(isDestination);
      // A curated landing shows exactly its declared shortcuts. Undeclared
      // categories fall back to their first six destination tools.
      const scopedDestinations = landing?.destinations?.length
        ? links(declaredDestinations, landing)
        : links(
            [
              ...declaredDestinations,
              ...(defaultEntryAlias && isDestination(defaultEntryAlias)
                ? [defaultEntryAlias]
                : []),
              ...roleLinks("destination").filter(isDestination),
            ],
            landing,
          ).slice(0, 6);
      const automations = roleLinks("automation");
      return [
        key,
        {
          actions,
          contextualActions,
          overview,
          summary,
          description,
          heading: landing?.heading && localizedLabel(landing.heading, locale),
          destinations: scopedDestinations,
          createActions: ownedCreations,
          automations: links(automations.slice(0, 12)),
          automationCount: automations.length,
          developerCount: roleLinks("developer").length,
        },
      ];
    }),
  );
}

interface AdminLandingLink {
  alias: string;
  title: string;
  description?: string;
}

export interface SidebarTool {
  route: string;
  title: string;
  category: string;
  subCategory?: string;
}

export function sidebarToolRoute(tool: EndpointMeta): string {
  // Generated metadata stores the preferred alias in toolName and the rest in aliases.
  return tool.toolName === pathSegmentsToToolName(tool.path, tool.method)
    ? [...tool.path, tool.method].join("/")
    : tool.toolName;
}

/** Place curated shortcuts using the same classified endpoint metadata as the directory. */
export function buildSidebarTools(
  landings: Readonly<
    Record<string, { destinations: readonly AdminLandingLink[] }>
  >,
  visibleTools: readonly EndpointMeta[],
): SidebarTool[] {
  const byAlias = new Map<string, EndpointMeta>();
  for (const tool of visibleTools) {
    for (const alias of [tool.toolName, ...tool.aliases]) {
      byAlias.set(alias, tool);
    }
  }
  const owned: SidebarTool[] = [];
  const crossListed: SidebarTool[] = [];
  for (const [category, { destinations }] of Object.entries(landings)) {
    for (const { alias, title } of destinations) {
      const tool = byAlias.get(alias);
      if (!tool || tool.path.some((segment) => segment.startsWith("["))) {
        continue;
      }
      const links = category === tool.category ? owned : crossListed;
      links.push({
        route: sidebarToolRoute(tool),
        title,
        category: tool.category,
        subCategory: tool.subCategory || undefined,
      });
    }
  }
  const routes = new Set<string>();
  return [...owned, ...crossListed].filter(({ route }) => {
    if (routes.has(route)) {
      return false;
    }
    routes.add(route);
    return true;
  });
}

export function humanCategoryName(value: string): string {
  const label = value
    .replaceAll(/([a-z\d])([A-Z])/g, "$1 $2")
    .replaceAll(/[-_]+/g, " ")
    .trim();
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function groupVisibleCategories(
  summaries: readonly { name: string; count: number }[],
  registry: ReadonlyMap<string, CategoryDefinitionSerialized>,
  order: readonly AdminGroup[],
  locale: CountryLanguage,
): {
  group: AdminGroup | undefined;
  categories: {
    name: string;
    label: string;
    count: number;
    metadata: CategoryDefinitionSerialized | undefined;
  }[];
}[] {
  const groups = new Map<
    AdminGroup | undefined,
    {
      name: string;
      label: string;
      count: number;
      metadata: CategoryDefinitionSerialized | undefined;
    }[]
  >();
  for (const { name, count } of summaries) {
    if (count <= 0) {
      continue;
    }
    const metadata = registry.get(name);
    const label = metadata
      ? (localizedLabel(metadata.labels, locale) ?? metadata.label)
      : humanCategoryName(name);
    const group =
      metadata?.group === "comms"
        ? "analytics"
        : metadata?.group === "platform"
          ? "system"
          : metadata?.group;
    const categories = groups.get(group) ?? [];
    categories.push({ name, label, count, metadata });
    groups.set(group, categories);
  }
  return [...new Set([...order, ...groups.keys()])].flatMap((group) => {
    const categories = groups.get(group);
    if (!categories?.length) {
      return [];
    }
    return [
      {
        group,
        categories: categories.toSorted(
          (a, b) =>
            (a.metadata?.order ?? Infinity) - (b.metadata?.order ?? Infinity) ||
            a.label.localeCompare(b.label, locale),
        ),
      },
    ];
  });
}

export function recentToolIds(
  current: readonly string[],
  opened: string,
): string[] {
  return [opened, ...current.filter((id) => id !== opened)].slice(0, 8);
}

export function orderSubcategories(
  subcategories: readonly { name: string; count: number }[],
  metadata: CategoryDefinitionSerialized | undefined,
  locale: CountryLanguage,
): { name: string; count: number; label: string }[] {
  return subcategories
    .filter(({ name, count }) => name.trim() && count > 0)
    .map((entry) => {
      const section = metadata?.subcategories?.[entry.name];
      return {
        ...entry,
        label: section
          ? (localizedLabel(section.labels, locale) ?? section.label)
          : humanCategoryName(entry.name),
      };
    })
    .toSorted(
      (a, b) =>
        (metadata?.subcategories?.[a.name]?.order ?? Infinity) -
          (metadata?.subcategories?.[b.name]?.order ?? Infinity) ||
        a.label.localeCompare(b.label, locale),
    );
}
