import { hasPage } from "./has-page";

const LEGAL_PAGES = {
  imprint: ["story/imprint", "imprint"],
  privacy: ["story/privacy-policy", "privacy"],
  terms: ["story/terms-of-service", "terms"],
} as const;

/** Where the active site has a legal page, undefined if it has none. */
export function legalPagePath(
  page: keyof typeof LEGAL_PAGES,
  onSite: (path: string) => boolean = hasPage,
): string | undefined {
  return LEGAL_PAGES[page].find((path) => onSite(path));
}
