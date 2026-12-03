/**
 * Public model directory: /[locale]/models
 * Every public chat model grouped by content tier, with search.
 */

import type { Metadata } from "next";
import { getEnvAvailability } from "next-vibe/agent/env-availability";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd, type JsonLdNode } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import type { JSX } from "react";

import { configScopedTranslation } from "@/env/i18n";

import { buildBreadcrumbList } from "../_components/structured-data";
import {
  CommercialUseOverview,
  type CommercialUseRow,
} from "../create/_shared/commercial-use-overview";
import type { CreateKind } from "../create/_shared/create-kinds";
import { CONTAINER } from "../story/_shared/marketing";
import { CompareSection } from "../story/compare/_shared/compare-ui";
import {
  CATALOG_DEFINITIONS,
  type CatalogMediaModelCounts,
  type CatalogType,
  getCatalogMediaModelCounts,
  listCatalogEntries,
} from "./_shared/model-catalog-entries";
import {
  buildModelDirectory,
  type DirectoryGroup,
  ModelDirectory,
} from "./_shared/model-directory";
import {
  ModelApiDocsLink,
  ModelPricingLink,
} from "./_shared/model-research-links";
import { scopedTranslation } from "./i18n";
import { ModelsIndexClient } from "./page-client";

export const revalidate = 3600;

/** Media catalog tabs and the Studio tool each one maps to. */
const MEDIA_KINDS: [CatalogType, CreateKind][] = [
  ["image", "image"],
  ["video", "video"],
  ["audio", "music"],
  ["tts", "speech"],
  ["stt", "transcribe"],
];

/** Every current media model with its commercial-use label. */
function commercialUseRows(
  locale: CountryLanguage,
  availability: Awaited<ReturnType<typeof getEnvAvailability>>,
): CommercialUseRow[] {
  return MEDIA_KINDS.flatMap(([type, kind]) =>
    listCatalogEntries(type, { availability }).flatMap((entry) => {
      const defKey = entry.key.slice(type.length + 1);
      const info = CATALOG_DEFINITIONS[type][defKey]?.commercialUse;
      return info && !entry.isLegacy
        ? [
            {
              id: entry.key,
              name: entry.name,
              kind,
              info,
              href: entry.slug ? `/${locale}/models/${entry.slug}` : null,
            },
          ]
        : [];
    }),
  );
}

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const count = getAvailableChatModelCount(false, await getEnvAvailability());
  return metadataGenerator(locale, {
    path: "models",
    title: t("meta.index.title", { appName, count }),
    category: t("meta.category"),
    description: t("meta.index.description", { appName }),
    imageAlt: t("meta.index.imageAlt", { appName }),
    keywords: [t("meta.index.keywords", { appName })],
  });
}

export interface ModelsIndexPageData {
  locale: CountryLanguage;
  /** Public chat-model count, same figure as the rest of the site */
  chatModelCount: number;
  mediaModelCounts: CatalogMediaModelCounts;
  /** Every model page as a plain link list (crawlable, incl. legacy + media). */
  directory: DirectoryGroup[];
  /** BreadcrumbList JSON-LD: Home > Models. */
  structuredData: JsonLdNode;
  /** License status of every media model, for the commercial-use overview. */
  commercialUse: CommercialUseRow[];
}

export async function tanstackLoader({
  params,
}: Props): Promise<ModelsIndexPageData> {
  const { locale } = await params;
  const availability = await getEnvAvailability();
  const { t } = scopedTranslation.scopedT(locale);
  return {
    locale,
    directory: buildModelDirectory(availability),
    structuredData: {
      "@context": "https://schema.org",
      ...buildBreadcrumbList(locale, [
        { name: t("breadcrumb.models"), path: "/models" },
      ]),
    },
    chatModelCount: getAvailableChatModelCount(false, availability),
    mediaModelCounts: getCatalogMediaModelCounts(availability),
    commercialUse: commercialUseRows(locale, availability),
  };
}

export function TanstackPage(data: ModelsIndexPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(data.locale);
  return (
    <>
      <JsonLd id="models-structured-data" data={data.structuredData} />
      <ModelsIndexClient
        locale={data.locale}
        chatModelCount={data.chatModelCount}
        mediaModelCounts={data.mediaModelCounts}
        researchLinks={
          <>
            <ModelPricingLink locale={data.locale} />
            <ModelApiDocsLink locale={data.locale} />
          </>
        }
        directorySection={
          <>
            <CommercialUseOverview
              locale={data.locale}
              rows={data.commercialUse}
              showKind
              className={`${CONTAINER} py-12 md:py-16`}
            />
            <ModelDirectory locale={data.locale} groups={data.directory} />
            <Div className={`${CONTAINER} pb-4`}>
              <Link
                href={`/${data.locale}/models/compare`}
                className="text-primary underline"
              >
                {t("compareHub.title")}
              </Link>
            </Div>
            <CompareSection locale={data.locale} />
          </>
        }
      />
    </>
  );
}

export default async function ModelsIndexPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
