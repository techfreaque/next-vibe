/**
 * Starting points of the setup. A template only ticks modules in advance:
 * nothing remembers it afterwards. A new one is a file here plus its texts.
 */

import type { CountryLanguage } from "../../../../core/i18n/core/config";
import {
  enableModuleRequirements,
  type InstallationModuleId,
  isTemplateModule,
} from "../../../../core/installation-modules/catalog";
import { template as developer } from "./developer";
import { template as empty } from "./empty";
import { template as freelancer } from "./freelancer";
import { scopedTranslation } from "./i18n";
import { template as privateAi } from "./private-ai";
import { template as shop } from "./shop";
import type { SetupTemplate } from "./types";
import { template as wholeCompany } from "./whole-company";

export const setupTemplates: readonly SetupTemplate[] = [
  privateAi,
  freelancer,
  shop,
  wholeCompany,
  developer,
  empty,
];

/** Templates add up. Only "empty" stands alone, whichever was picked first. */
export function toggleTemplate(
  picked: readonly SetupTemplate["id"][],
  id: SetupTemplate["id"],
): SetupTemplate["id"][] {
  if (picked.includes(id)) {
    return picked.filter((item) => item !== id);
  }
  return id === empty.id
    ? [id]
    : [...picked.filter((item) => item !== empty.id), id];
}

/** What several templates tick together, with everything those modules need. */
export function templateModules(
  templates: readonly SetupTemplate[],
  available: readonly InstallationModuleId[],
): InstallationModuleId[] {
  const chosen = templates
    .flatMap(({ modules }) => (modules === "all" ? available : modules))
    .filter(isTemplateModule);
  return enableModuleRequirements(chosen).filter((id) =>
    available.includes(id),
  );
}

/**
 * The template that says most about what is switched on: its first thing to do
 * is offered at the end. Nobody has to remember what was picked.
 */
export function closestTemplate(
  enabled: readonly InstallationModuleId[],
): SetupTemplate {
  return setupTemplates
    .filter(
      ({ modules }) =>
        modules !== "all" && modules.every((id) => enabled.includes(id)),
    )
    .reduce<SetupTemplate>(
      (best, item) => (item.modules.length > best.modules.length ? item : best),
      empty,
    );
}

const MIN_STEM = 4;

function words(text: string, locale: CountryLanguage): string[] {
  return text
    .toLocaleLowerCase(locale)
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word.length > 1);
}

/** "bakeries" finds "bakery": both start with the same stem. */
function sameWord(typed: string, known: string): boolean {
  if (typed === known) {
    return true;
  }
  const stem = Math.max(MIN_STEM, Math.min(typed.length, known.length) - 2);
  return (
    typed.length >= MIN_STEM &&
    known.length >= MIN_STEM &&
    typed.slice(0, stem) === known.slice(0, stem)
  );
}

/** The closest templates first. No match gives all of them, never a dead end. */
export function findTemplates(
  text: string,
  locale: CountryLanguage,
): { templates: readonly SetupTemplate[]; matched: boolean } {
  const { t } = scopedTranslation.scopedT(locale);
  const typed = words(text, locale);
  const ranked = setupTemplates
    .map((template) => {
      const known = words(
        `${t(`${template.id}.name`)} ${t(`${template.id}.words`)}`,
        locale,
      );
      return {
        template,
        hits: typed.filter((word) => known.some((item) => sameWord(word, item)))
          .length,
      };
    })
    .filter(({ hits }) => hits > 0)
    .toSorted((a, b) => b.hits - a.hits);
  return ranked.length > 0
    ? { templates: ranked.map(({ template }) => template), matched: true }
    : { templates: setupTemplates, matched: false };
}
