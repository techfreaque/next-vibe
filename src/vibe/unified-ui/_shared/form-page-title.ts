import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../core/i18n/core/config";

/**
 * A form page names what it does in full: "Edit employee", where the short
 * title on its button only says "Edit". Other pages keep their short name.
 */
export function formPageTitle(
  endpoint: CreateApiEndpointAny,
  locale: CountryLanguage,
): string | undefined {
  return endpoint.ui?.kind === "action"
    ? endpoint.scopedTranslation.scopedT(locale).t(endpoint.title)
    : undefined;
}
