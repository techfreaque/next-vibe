/**
 * schema.org JSON-LD for the public site. Rendered with <JsonLd> from
 * next-vibe-ui. Every price, count and date comes from its source of truth
 * (products, free-credit constants, model registry, blog registry), never from
 * copy. No ratings or reviews: we have none to show, so none are claimed.
 */

import {
  type CountryLanguage,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";
import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { canonicalSeoLocale } from "next-vibe/core/i18n/core/seo-locales";
import type { JsonLdNode } from "next-vibe/ui/components/json-ld";

import { scopedTranslation as blogScopedTranslation } from "@/_pages/story/blog/i18n";
import { getBlogPostCard } from "@/_pages/story/blog/posts-cards";
import { scopedTranslation as subscriptionPageTranslation } from "@/_pages/subscription/i18n";
import { FOUNDED_YEAR, GITHUB_REPO_URL } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import {
  FREE_CREDIT_ALLOWANCE,
  FREE_CREDIT_MAX_TOTAL,
  FREE_CREDIT_SIGNED_IN_TOTAL,
} from "@/products/constants";
import { scopedTranslation as productsScopedTranslation } from "@/products/i18n";
import {
  getSubscriptionTiers,
  type Product,
  ProductIds,
  productsRepository,
} from "@/products/platform-products";
import { BLOG_POSTS, type BlogPostSlug } from "@/seo/blog-posts";
import { type BreadcrumbEntry, withHomeBreadcrumb } from "@/seo/breadcrumbs";
import { scopedTranslation } from "@/seo/i18n";

const SCHEMA_CONTEXT = "https://schema.org";
const IN_STOCK = "https://schema.org/InStock";
/** MIT for the app layer, GPL-3.0 for the next-vibe framework core. */
const LICENSE_URLS = [
  "https://opensource.org/licenses/MIT",
  "https://www.gnu.org/licenses/gpl-3.0.html",
];
/** Verified live external profiles and directory listings (no X/Twitter account exists). */
export const VERIFIED_PROFILE_URLS: readonly string[] = [
  GITHUB_REPO_URL,
  "https://alternativeto.net/software/unbottled-ai/",
  "https://startup-list.org/startup/unbottledai",
  "https://launched.tools/tools/unbottled-ai",
  "https://aiagentsdirectory.com/agent/unbottledai",
  "https://agentlocker.ai/agent/unbottled-ai",
];
const SITE_LANGUAGES = [...LanguagesArr];
/** SoftwareApplication featureList, in the order the key facts use. */
const APP_FEATURE_KEYS = [
  "models",
  "filter",
  "media",
  "api",
  "openSource",
  "privacy",
] as const;

function siteSameAs(locale: CountryLanguage): string[] {
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return [configT("social.discordInvite"), ...VERIFIED_PROFILE_URLS];
}

/** Canonical origin, same source as every page's canonical/hreflang tags. */
function siteBase(locale: CountryLanguage): string {
  const { t: configT } = configScopedTranslation.scopedT(locale);
  return configT("websiteUrl").replace(/\/+$/, "");
}

/** Absolute URL of a locale page, e.g. pageUrl("en-US", "/models"). */
export function pageUrl(locale: CountryLanguage, path: string): string {
  return `${siteBase(locale)}/${locale}${path}`;
}

/** @id of the site Organization node, for seller/publisher references. */
export function organizationId(locale: CountryLanguage): string {
  return `${siteBase(locale)}/#organization`;
}

/** @id of the site WebSite node (root layout graph), for isPartOf references. */
export function websiteId(locale: CountryLanguage): string {
  return `${siteBase(locale)}/#website`;
}

/** Default share image (public/og-image.jpg), real size 1200x630. */
export function defaultImage(locale: CountryLanguage): JsonLdNode {
  return {
    "@type": "ImageObject",
    url: `${siteBase(locale)}/og-image.jpg`,
    width: 1200,
    height: 630,
  };
}

/**
 * Self-contained Organization node for author/publisher fields. Google's
 * Article validator wants author.name and publisher.name inline; the shared
 * @id keeps it the same entity as the site graph's Organization.
 */
export function organizationNode(locale: CountryLanguage): JsonLdNode {
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const base = siteBase(locale);
  return {
    "@type": "Organization",
    "@id": organizationId(locale),
    name: configT("group.name"),
    url: base,
    logo: {
      "@type": "ImageObject",
      url: `${base}/logo.png`,
      width: 512,
      height: 512,
    },
  };
}

function buildOrganization(locale: CountryLanguage): JsonLdNode {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const base = siteBase(locale);
  return {
    "@type": "Organization",
    "@id": organizationId(locale),
    name: configT("group.name"),
    url: base,
    foundingDate: String(FOUNDED_YEAR),
    logo: {
      "@type": "ImageObject",
      url: `${base}/logo.png`,
      width: 512,
      height: 512,
    },
    email: configT("emails.support"),
    sameAs: siteSameAs(locale),
    contactPoint: {
      "@type": "ContactPoint",
      email: configT("emails.support"),
      contactType: t("structuredData.organization.contactPoint.contactType"),
      availableLanguage: LanguagesArr.map((language) =>
        configT(`languages.${language}`),
      ),
    },
  };
}

function offer(
  product: Pick<Product, "price" | "currency">,
  fields: {
    name: string;
    description: string;
    url: string;
    seller: JsonLdNode;
    billingDuration?: "P1M" | "P1Y";
  },
): JsonLdNode {
  const base: JsonLdNode = {
    "@type": "Offer",
    name: fields.name,
    description: fields.description,
    price: product.price,
    priceCurrency: product.currency,
    url: fields.url,
    availability: IN_STOCK,
    seller: fields.seller,
  };
  if (fields.billingDuration === undefined) {
    return base;
  }
  return {
    ...base,
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: product.price,
      priceCurrency: product.currency,
      billingDuration: fields.billingDuration,
      unitCode: fields.billingDuration === "P1M" ? "MON" : "ANN",
    },
  };
}

/** Free tier, every active monthly and yearly plan and the credit pack
 * (a top-up for subscribers), at the locale's real checkout prices. */
export function buildPlanOffers(
  locale: CountryLanguage,
  modelCount: number,
): JsonLdNode[] {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productT } = productsScopedTranslation.scopedT(locale);
  const products = productsRepository.getProducts(locale);
  const free = products[ProductIds.FREE_TIER];
  const pack = products[ProductIds.CREDIT_PACK];
  const url = pageUrl(locale, "/subscription/overview");
  const seller = { "@id": organizationId(locale) };
  const tiers = getSubscriptionTiers(locale);
  return [
    offer(free, {
      name: productT(free.name),
      description: t("structuredData.app.freeOffer", {
        guest: FREE_CREDIT_ALLOWANCE.guest,
        signedIn: FREE_CREDIT_SIGNED_IN_TOTAL,
        max: FREE_CREDIT_MAX_TOTAL,
      }),
      url,
      seller,
    }),
    ...tiers.map((tier) =>
      offer(tier, {
        name: productT(tier.name),
        description:
          modelCount > 0
            ? productT(products[tier.productId].description, {
                subCredits: tier.credits,
                modelCount,
              })
            : subscriptionPageTranslation
                .scopedT(locale)
                .t("subscription.overview.plans.creditsPerMonth", {
                  credits: tier.creditsLabel,
                }),
        url,
        seller,
        billingDuration: "P1M",
      }),
    ),
    ...tiers.flatMap((tier): JsonLdNode[] =>
      tier.yearlyPrice === null
        ? []
        : [
            offer(
              { price: tier.yearlyPrice, currency: tier.currency },
              {
                name: t("structuredData.app.yearlyName", {
                  plan: productT(tier.name),
                }),
                description: t("structuredData.app.yearlyDescription", {
                  subCredits: tier.credits,
                }),
                url,
                seller,
                billingDuration: "P1Y",
              },
            ),
          ],
    ),
    offer(pack, {
      name: productT(pack.name),
      description: productT(pack.description),
      url,
      seller,
    }),
  ];
}

/**
 * Site-wide graph for the root layout: who runs the site (Organization), the
 * site itself (WebSite), the application (SoftwareApplication with real offers
 * and licenses) and the open source code it runs on (SoftwareSourceCode).
 */
export function buildSiteStructuredData({
  locale,
  modelCount,
  providerCount,
}: {
  locale: CountryLanguage;
  modelCount: number;
  providerCount: number;
}): JsonLdNode {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const base = siteBase(locale);
  const appName = configT("appName");
  const description = t("structuredData.app.description", {
    modelCount,
    providerCount,
  });
  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [
      buildOrganization(locale),
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        name: appName,
        url: base,
        description,
        inLanguage: SITE_LANGUAGES,
        publisher: { "@id": organizationId(locale) },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${base}/#app`,
        name: appName,
        url: pageUrl(canonicalSeoLocale(locale), "/story"),
        description,
        applicationCategory: "CommunicationApplication",
        operatingSystem: "Web, Linux, macOS, Windows",
        isAccessibleForFree: true,
        availableLanguage: SITE_LANGUAGES,
        image: defaultImage(locale),
        author: { "@id": organizationId(locale) },
        publisher: { "@id": organizationId(locale) },
        sameAs: siteSameAs(locale),
        license: LICENSE_URLS,
        featureList: APP_FEATURE_KEYS.map((key) =>
          t(`structuredData.app.features.${key}`),
        ),
        offers: buildPlanOffers(locale, modelCount),
      },
      {
        "@type": "SoftwareSourceCode",
        "@id": `${base}/#source`,
        name: appName,
        codeRepository: GITHUB_REPO_URL,
        programmingLanguage: "TypeScript",
        license: LICENSE_URLS,
        author: { "@id": organizationId(locale) },
      },
    ],
  };
}

/** Self-hosted business suite page: consistent SoftwareApplication node. */
export function buildBusinessStructuredData({
  locale,
  description,
}: {
  locale: CountryLanguage;
  description: string;
}): JsonLdNode {
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const url = pageUrl(canonicalSeoLocale(locale), "/story/business");
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "SoftwareApplication",
    "@id": `${url}#software`,
    name: configT("appName"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Linux, macOS, Windows",
    isAccessibleForFree: true,
    description,
    url,
    author: { "@id": organizationId(locale) },
    publisher: { "@id": organizationId(locale) },
    sameAs: siteSameAs(locale),
    license: LICENSE_URLS,
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
      availability: IN_STOCK,
      url,
      seller: { "@id": organizationId(locale) },
    },
  };
}

/** Pricing page: digital service plans and credit offers. */
export function buildPricingStructuredData({
  locale,
  modelCount,
}: {
  locale: CountryLanguage;
  modelCount: number;
}): JsonLdNode {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  const url = pageUrl(locale, "/subscription/overview");
  return {
    "@context": SCHEMA_CONTEXT,
    "@type": "Service",
    "@id": `${url}#service`,
    name: t("structuredData.pricing.name", { appName }),
    description:
      modelCount > 0
        ? t("structuredData.pricing.description", {
            modelCount,
            planCount: getSubscriptionTiers(locale).length,
          })
        : subscriptionPageTranslation
            .scopedT(locale)
            .t("subscription.overview.howItWorks.description"),
    url,
    image: defaultImage(locale),
    provider: { "@id": organizationId(locale) },
    serviceType: t("meta.category"),
    offers: buildPlanOffers(locale, modelCount),
  };
}

/** BlogPosting + BreadcrumbList for one post (null for an unknown slug). */
export function buildBlogPostStructuredData({
  locale,
  slug,
}: {
  locale: CountryLanguage;
  slug: BlogPostSlug;
}): JsonLdNode | null {
  const card = getBlogPostCard(slug, locale);
  if (card === undefined) {
    return null;
  }
  const published = BLOG_POSTS[slug].date;
  return buildPostStructuredData(locale, {
    title: card.title,
    description: card.excerpt,
    section: card.categoryTitle,
    path: card.path,
    published,
    language: getLanguageFromLocale(locale),
    crumbs: blogPostBreadcrumbs(locale, { name: card.title, path: card.path }),
  });
}

/** BlogPosting + BreadcrumbList for any dated text: a post, a diary entry. */
export function buildPostStructuredData(
  locale: CountryLanguage,
  post: {
    title: string;
    description: string;
    section: string;
    path: string;
    /** YYYY-MM-DD. */
    published: string;
    /** Language of the text, which can differ from the page around it. */
    language: string;
    crumbs: readonly BreadcrumbEntry[];
  },
): JsonLdNode {
  const url = pageUrl(locale, post.path);
  const author = organizationNode(locale);
  return {
    "@context": SCHEMA_CONTEXT,
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.description,
        articleSection: post.section,
        datePublished: post.published,
        dateModified: post.published,
        inLanguage: post.language,
        url,
        mainEntityOfPage: url,
        image: defaultImage(locale),
        author,
        publisher: author,
        isPartOf: { "@id": websiteId(locale) },
      },
      buildBreadcrumbList(locale, post.crumbs),
    ],
  };
}

/** The shared section and leaf shown in a blog post's trails. */
export function blogPostBreadcrumbs(
  locale: CountryLanguage,
  post: BreadcrumbEntry,
): BreadcrumbEntry[] {
  const { t } = blogScopedTranslation.scopedT(locale);
  return [{ name: t("page.title"), path: "/story/blog" }, post];
}

/** Ordered public links shown by a directory or index page. */
export function buildItemList(
  locale: CountryLanguage,
  entries: readonly BreadcrumbEntry[],
): JsonLdNode {
  return {
    "@type": "ItemList",
    itemListElement: entries.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      url: pageUrl(locale, path),
    })),
  };
}

/** `crumbs` lists the levels below the locale root, with the current page last. */
export function buildBreadcrumbList(
  locale: CountryLanguage,
  crumbs: readonly BreadcrumbEntry[],
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: withHomeBreadcrumb(locale, crumbs).map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: pageUrl(locale, crumb.path),
    })),
  };
}
