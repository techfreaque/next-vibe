import { z } from "zod";

import { endpointUiMetaSchema } from "../../core/definition/ui-metadata";
import type { CountryLanguage } from "../../core/i18n/core/config";

const jobSchema = endpointUiMetaSchema.shape.job.unwrap();

export const libraryCatalogEntrySchema = z.object({
  route: z.string(),
  aliases: z.array(z.string()).optional(),
  keywords: z.array(z.string()).optional(),
  synonyms: z.array(z.string()).optional(),
  developerTool: z.literal(true).optional(),
  title: z.string(),
  fullTitle: z.string().optional(),
  description: z.string(),
  directoryPriority: z.int().nonnegative().optional(),
  directoryDescription: z.string().optional(),
  categoryLabel: z.string(),
  sectionLabel: z.string().optional(),
  /** Registry key of the owning category: the app this entry belongs to. */
  category: z.string().optional(),
  /** Registry key of the subcategory: the app menu this entry belongs to. */
  subCategory: z.string().optional(),
  kind: endpointUiMetaSchema.shape.kind.unwrap(),
  job: jobSchema,
  scope: endpointUiMetaSchema.shape.scope.unwrap(),
  publicPlatformRead: z.literal(true).optional(),
  webPage: endpointUiMetaSchema.shape.webPage,
  space: z.string().optional(),
  recordOf: z.string().optional(),
  surfaces: z.array(z.enum(["web", "cli", "mcp", "ai"])).optional(),
  cliCommand: z.string().optional(),
  picker: z
    .object({ route: z.string(), field: z.string(), recordParam: z.string() })
    .optional(),
});

export const libraryCatalogSchema = z.object({
  companyId: z.uuid().optional(),
  /** Company tools omitted from menus while they are irrelevant to this workspace. */
  hiddenMenuRoutes: z.array(z.string()).optional(),
  /** Apps without tools whose page is switched off here. */
  closedApps: z.array(z.string()).optional(),
  selfOnly: z.boolean(),
  jobs: z.array(z.object({ id: jobSchema, count: z.int().positive() })),
  entries: z.array(libraryCatalogEntrySchema),
});

export type LibraryCatalogEntry = z.infer<typeof libraryCatalogEntrySchema>;
export type LibraryCatalog = z.infer<typeof libraryCatalogSchema>;

export function libraryPageHref(
  entry: LibraryCatalogEntry,
  locale: CountryLanguage,
): string | undefined {
  const { webPage, route } = entry;
  if (!webPage) {
    return undefined;
  }
  const view = webPage.openToolView ? `?view=${encodeURIComponent(route)}` : "";
  return `/${locale}/${webPage.path}${view}`;
}

const freeFloatingLineMutation = /\/lines?\/(?:add|remove)\/(?:POST|DELETE)$/u;

const hiddenDuplicateLibraryRoutes = new Set([
  "subscription-provider-switch-start",
  "subscription/company/[companyId]/get/GET",
]);

/** Search offers a record picker for actions that first need a target. */
export function isLibraryEntry(entry: LibraryCatalogEntry): boolean {
  if (entry.kind === "action" && entry.picker !== undefined) {
    return false;
  }
  if (entry.kind === "action" && freeFloatingLineMutation.test(entry.route)) {
    return false;
  }
  if (hiddenDuplicateLibraryRoutes.has(entry.route)) {
    return false;
  }
  return true;
}
