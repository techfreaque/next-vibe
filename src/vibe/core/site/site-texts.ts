import type { Languages } from "../i18n/core/config";
import type { NestedValue } from "../i18n/core/shared-translation-utils";

/** One language: the name of a translation scope, then the texts replaced in it. */
type OwnScopes = Readonly<
  Record<string, Readonly<Record<string, NestedValue>>>
>;

/**
 * What a site says in its own words instead of the shared texts. A language
 * without an entry here shows the English ones. A country comes before its
 * language: what an American or an Austrian says differently.
 */
export type SiteTexts = {
  readonly en?: OwnScopes;
  readonly "en-US"?: OwnScopes;
  readonly "de-AT"?: OwnScopes;
} & {
  readonly [Language in Exclude<Languages, "en">]?: () => OwnScopes;
};

type OwnTexts<Shared> = Shared extends string
  ? string
  : { readonly [Key in keyof Shared]?: OwnTexts<Shared[Key]> };

/** Checks a site's texts against the shared ones: `satisfies OwnScopeTexts<...>`. */
export type OwnScopeTexts<SharedScopes> = {
  readonly [Scope in keyof SharedScopes]?: OwnTexts<SharedScopes[Scope]>;
};
