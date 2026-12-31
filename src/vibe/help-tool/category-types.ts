/**
 * Category system types for the admin sidebar.
 *
 * Each module in src/<module>/category.ts exports a
 * CategoryDefinition that describes how that module appears in the admin UI.
 *
 * vibe gen scans for category.ts files and generates
 * src/generated/category-registry.ts
 */

import type { pathToAliasMap } from "@/generated/endpoints/alias-map-dev";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import type { ToolNavigationDefaults } from "../core/definition/endpoints-meta";
import type { UiJobId } from "../core/definition/ui-metadata";
import type { CountryLanguage, Languages } from "../core/i18n/core/config";
import type { InstallationModuleId } from "../core/installation-modules/catalog";
import type { UserPermissionRole } from "../identity/roles/enum";
import type { IconKey } from "../unified-ui/widgets/form-fields/icon-field/icons";

/** Top-level grouping in the admin sidebar */
export type AdminGroup =
  | "ai"
  | "analytics"
  | "business"
  | "billing"
  | "people"
  | "content"
  | "system"
  | "comms"
  | "platform";

/**
 * Launcher section of a /tools app: what the work is about. Every app is a
 * platform app; the sections only group tiles by subject.
 */
export type LauncherGroup =
  | "money"
  | "customers"
  | "marketing"
  | "operations"
  | "team"
  | "ai"
  | "system";

/** Where an app's tile sits on the /tools launcher. */
export interface LauncherPlacement {
  group: LauncherGroup;
  /** Order within the section (lower = first). */
  order: number;
}

type CatalogAlias = keyof typeof pathToAliasMap;
type LocalizedSearchTerms = Record<Languages, string[]>;
type LocalizedToolCopy = Record<
  Languages,
  { title: string; description: string }
>;

export interface CategoryLanding<TAlias extends string = string> {
  /** Heading for the admin landing only. */
  heading?: Partial<Record<CountryLanguage, string>>;
  /** Plain-language descriptions for specifically declared admin shortcuts. */
  destinationDescriptions?: Partial<
    Record<TAlias, Partial<Record<CountryLanguage, string>>>
  >;
  /** Summary endpoint rendered using the shared category metrics presentation. */
  summary?: {
    alias: TAlias;
    scope: "company" | "platform";
    /** Static request values for the embedded read, such as a reporting section. */
    args?: Record<string, string>;
    home?: boolean;
    /** Request values used when this summary appears on the workspace home. */
    homeArgs?: Record<string, string>;
    progressive?: boolean;
  };
  /** Ordered list and report entry points. */
  destinations?: readonly TAlias[];
  /** Leading destinations that stay together in the job shortcuts. Defaults to one. */
  primaryCount?: number;
  /** A GET endpoint that can be shown without an entity identifier. */
  overview?: { alias: TAlias; scope: "company" | "platform" };
  /** Ordered create or contextual workflow actions. Read links become destinations. */
  actions?: readonly TAlias[];
  /** Select one declared action using the company overview response. */
  contextualActions?: boolean;
}

interface AdminPlacement {
  /** Slash-delimited endpoint paths, without child paths. */
  adminPaths?: readonly string[];
  /** Slash-delimited endpoint path prefixes, matched on complete segments. */
  adminPathPrefixes?: readonly string[];
}

/** A menu entry with its own plain-language name in the app's top bar. */
export interface AppMenuItem {
  alias: CatalogAlias;
  /** Menu label per locale; the page keeps its own title. */
  label: Partial<Record<CountryLanguage, string>>;
  /**
   * Request values the page opens with, e.g. a list's role filter, so two
   * menus can show the same list narrowed differently.
   */
  args?: Record<string, string>;
}

/**
 * A menu entry that leaves /tools for another page of the product, such as
 * the public site or the AI chat. `href` is the path after the locale.
 */
export interface AppMenuLink {
  href: `/${string}`;
  label: Partial<Record<CountryLanguage, string>>;
}

/**
 * A heading inside an app menu dropdown: the items after it, up to the next
 * heading, show as one group under this name (Odoo's menu sections).
 */
export interface AppMenuHeading {
  heading: Partial<Record<CountryLanguage, string>>;
}

/** A named sub-section within a category */
export interface SubcategoryDefinition extends AdminPlacement {
  icon: IconKey;
  /** Sort order within category (lower = first) */
  order: number;
  /** Display labels per locale */
  label: Partial<Record<CountryLanguage, string>>;
  /**
   * Ordered top-bar menu of the /tools app. Any catalog tool may be listed,
   * also one from another category: listing it moves it into this app. Once
   * a category declares items on any subcategory, only those menus show; its
   * other tools stay reachable from search and links.
   */
  items?: readonly (
    | CatalogAlias
    | AppMenuItem
    | AppMenuLink
    | AppMenuHeading
  )[];
}

export interface RecordSearchDestination<
  TEndpoint extends CreateApiEndpointAny = CreateApiEndpointAny,
> {
  alias: keyof typeof pathToAliasMap;
  field: Extract<
    {
      [
        TKey in keyof TEndpoint["types"]["RequestInput"]
      ]: string extends TEndpoint["types"]["RequestInput"][TKey] ? TKey : never;
    }[keyof TEndpoint["types"]["RequestInput"]],
    string
  >;
}

/**
 * Category definition exported from a module's category.ts.
 * Must be a plain const (no dynamic imports) - the generator reads this at build time.
 */
export interface CategoryDefinition extends AdminPlacement {
  navigation?: ToolNavigationDefaults;
  /** Alternate queries for existing web destinations, keyed by their registered aliases. */
  searchTerms?: Partial<Record<CatalogAlias, LocalizedSearchTerms>>;
  /** Short, web-specific tool copy when the endpoint serves other audiences too. */
  toolCopy?: Partial<Record<CatalogAlias, LocalizedToolCopy>>;
  description?: Partial<Record<CountryLanguage, string>>;
  createActions?: readonly CatalogAlias[];
  landing?: CategoryLanding<CatalogAlias>;
  /** Must match the `category` key used in the module's definition.ts files. */
  key: string;
  job: UiJobId;
  /** Stable subgroup ID within the job. */
  space?: string;
  /** Display labels per locale */
  label: Partial<Record<CountryLanguage, string>>;
  /** Which super-group this belongs to in the sidebar */
  group: AdminGroup;
  /** Icon shown for the category in the sidebar */
  icon: IconKey;
  /** Sort order within the group (lower = first) */
  order: number;
  /**
   * Preferred entry by role. On a category landing without explicit
   * destinations, the admin entry leads the list when it is a permitted
   * standalone GET tool. Use the endpoint's first alias.
   */
  defaultEntry: {
    [UserPermissionRole.ADMIN]: keyof typeof pathToAliasMap;
    [UserPermissionRole.CUSTOMER]: keyof typeof pathToAliasMap;
    [UserPermissionRole.PUBLIC]: keyof typeof pathToAliasMap;
  };

  /** Named sub-sections within this category */
  subcategories?: Record<string, SubcategoryDefinition>;
  /** Optional local admin lookup into an existing GET list's string filter. */
  recordSearch?: RecordSearchDestination;
  /**
   * Alias of a GET report rendered at the top of the admin catalog root (the
   * first thing an admin sees). The lowest-order category that declares one
   * and that the viewer may open wins.
   */
  catalogOverview?: keyof typeof pathToAliasMap;
  /**
   * Key of the /tools app this category's tools open in. The category gets no
   * launcher tile of its own; the target app lists the tools it wants in its
   * menus and keeps the rest reachable.
   */
  mergeInto?: string;
  /**
   * What the /tools app opens on, best first (usually its dashboard). The
   * first one the viewer may open wins; without a match the app opens on its
   * landing overview, its default entry, then its first menu entry.
   */
  appHome?: readonly CatalogAlias[];
  /** Section and order of the app's launcher tile. */
  launcher?: LauncherPlacement;
  /**
   * The tile opens this product page (path after the locale) instead of a
   * tool, e.g. the AI chat. Shown to every viewer who sees the launcher.
   */
  appLink?: `/${string}`;
  /** Module `appLink` belongs to. An app with tools has it from its tools. */
  appLinkModule?: InstallationModuleId;
}

/**
 * Serialized form of CategoryDefinition (no live endpoint references)
 * — safe to include in generated files.
 */
export interface CategoryDefinitionSerialized extends AdminPlacement {
  navigation?: ToolNavigationDefaults;
  searchTerms?: Partial<Record<string, LocalizedSearchTerms>>;
  toolCopy?: Partial<Record<string, LocalizedToolCopy>>;
  descriptions?: Record<string, string>;
  createActions?: readonly string[];
  landing?: CategoryLanding;
  key: string;
  /** Older generated catalogs can still be resolved without placement. */
  job?: UiJobId;
  space?: string;
  /** Default label (en-GLOBAL fallback) */
  label: string;
  /** Labels for all locales */
  labels: Record<string, string>;
  group: AdminGroup;
  icon: IconKey;
  order: number;
  /** alias or path-joined string of the defaultEntry endpoint */
  defaultEntryAlias?: string;
  /** URL path to navigate to instead of opening an endpoint */
  defaultEntryLink?: string;
  recordSearch?: { alias: string; field: string };
  /** Alias of the report shown at the catalog root (see CategoryDefinition). */
  catalogOverview?: string;
  /** Key of the /tools app this category's tools open in. */
  mergeInto?: string;
  /** What the /tools app opens on, best first (see CategoryDefinition). */
  appHome?: readonly string[];
  /** Section and order of the app's launcher tile. */
  launcher?: LauncherPlacement;
  /** Product page the tile opens instead of a tool (see CategoryDefinition). */
  appLink?: string;
  /** Module `appLink` belongs to (see CategoryDefinition). */
  appLinkModule?: InstallationModuleId;
  subcategories?: Record<
    string,
    AdminPlacement & {
      icon: IconKey;
      order: number;
      /** Default label (en-GLOBAL fallback) */
      label: string;
      /** Labels for all locales */
      labels: Record<string, string>;
      /** alias or path-joined string of the subcategory defaultEntry */
      defaultEntryAlias?: string;
      /** URL path to navigate to instead of opening an endpoint */
      defaultEntryLink?: string;
      /** Ordered top-bar menu items (see SubcategoryDefinition.items). */
      items?: readonly (
        | string
        | {
            alias: string;
            labels: Record<string, string>;
            args?: Record<string, string>;
          }
        | { href: string; labels: Record<string, string> }
        | { heading: Record<string, string> }
      )[];
    }
  >;
}
