import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { metadataGenerator } from "next-vibe/core/i18n/core/metadata";
import { isModuleOn } from "next-vibe/core/installation-modules/store.server";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { ArrowRight } from "next-vibe/ui/components/icons/ArrowRight";
import { BookOpen } from "next-vibe/ui/components/icons/BookOpen";
import { Calendar } from "next-vibe/ui/components/icons/Calendar";
import { Clock } from "next-vibe/ui/components/icons/Clock";
import { Mail } from "next-vibe/ui/components/icons/Mail";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX } from "react";

import { scopedTranslation as diaryScopedTranslation } from "@/diary/i18n";
import { DIARY_PATH } from "@/diary/paths";
import { configScopedTranslation } from "@/env/i18n";
import { NewsletterStatusRepository } from "@/newsletter/status/repository";
import { getReferralRateParams } from "@/referral/config";
import {
  BLOG_CATEGORIES,
  type BlogCategory,
  isPinnedBlogPost,
} from "@/seo/blog-posts";
import { buildBreadcrumbList, buildItemList } from "@/seo/page-structured-data";

import { CONTAINER, Cta, CtaBand, PageHero } from "../_shared/marketing";
import { formatCompareDate } from "../compare/_shared/compare-data";
import {
  COMPARE_CHECKED_DATE,
  COMPARE_HUB_PATH,
} from "../compare/_shared/platforms";
import { scopedTranslation as compareScopedTranslation } from "../compare/i18n";
import { scopedTranslation as faqScopedTranslation } from "../uncensored-ai-faq/i18n";
import {
  BLOG_PATH,
  blogCategoryPath,
  parseBlogCategory,
  selectBlogPosts,
} from "./categories";
import { BlogCategoryBadge } from "./category-badge";
import { scopedTranslation } from "./i18n";
import { type BlogPostCard, listBlogPostCards } from "./posts-cards";
import { UNCENSORED_AI_FAQ_PATH } from "./topics";

// Per-visitor newsletter CTA (the story layout is force-dynamic anyway)
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const generateMetadata = async ({
  params,
}: Props): Promise<Metadata> => {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");
  return metadataGenerator(locale, {
    path: "story/blog",
    title: t("page.meta.title", { appName }),
    category: t("page.meta.category"),
    description: t("page.meta.description", { appName }),
    imageAlt: t("page.meta.imageAlt", { appName }),
    keywords: [t("page.meta.keywords", { appName })],
  });
};

export interface BlogIndexPageData {
  locale: CountryLanguage;
  /** Category in the address, or null for all posts. */
  category: BlogCategory | null;
  /** Visitor is on the newsletter list (confirmed or pending): no signup CTA */
  onNewsletterList: boolean;
  hasNewsletter: boolean;
}

export async function tanstackLoader({
  params,
  searchParams,
}: Props): Promise<BlogIndexPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  const newsletterStatus = await NewsletterStatusRepository.getOwnStatusSafe(
    user,
    logger,
  );
  return {
    locale,
    category: parseBlogCategory((await searchParams)["category"]),
    onNewsletterList: newsletterStatus?.subscribed === true,
    hasNewsletter: await isModuleOn("newsletter"),
  };
}

interface BlogCardData {
  href: string;
  title: string;
  category: BlogCategory;
  excerpt: string;
  readTime: string;
  date: string | undefined;
  pinned: boolean;
}

function PostCard({
  post,
  locale,
  readMore,
  pinnedLabel,
}: {
  post: BlogCardData;
  locale: CountryLanguage;
  readMore: string;
  pinnedLabel: string;
}): JSX.Element {
  return (
    <Div className="group relative flex h-full flex-col rounded-xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-primary/40">
      <Div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
        <BlogCategoryBadge category={post.category} locale={locale} />
        {post.pinned && (
          <Span className="inline-flex items-center gap-1 font-semibold text-foreground">
            <Pin className="h-3 w-3" />
            {pinnedLabel}
          </Span>
        )}
        {post.date !== undefined && (
          <Span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {post.date}
          </Span>
        )}
        <Span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {post.readTime}
        </Span>
      </Div>
      <H2 className="mt-4 border-none pb-0 text-lg font-semibold leading-snug tracking-tight text-balance">
        {/* The link covers the card; the category badge lies above it. */}
        <Link href={post.href} className="after:absolute after:inset-0">
          {post.title}
        </Link>
      </H2>
      <P className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {post.excerpt}
      </P>
      <Span className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 text-sm font-medium text-primary">
        {readMore}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Span>
    </Div>
  );
}

function CategoryFilter({
  locale,
  active,
  options,
  label,
}: {
  locale: CountryLanguage;
  active: BlogCategory | null;
  options: readonly {
    category: BlogCategory | null;
    title: string;
    count: number;
  }[];
  label: string;
}): JSX.Element {
  return (
    <Nav
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {/* The row scrolls sideways on a phone: the chosen category leads it. */}
      {options.map(({ category, title, count }) => (
        <Link
          key={category ?? "all"}
          href={`/${locale}${blogCategoryPath(category)}`}
          ariaCurrent={category === active ? "page" : undefined}
          exactActiveMatch
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
            category === active
              ? "border-primary bg-primary text-primary-foreground max-sm:order-first"
              : "border-border bg-card text-foreground hover:border-primary/40",
          )}
        >
          {title}
          <Span
            className={cn(
              "text-xs tabular-nums",
              category === active
                ? "text-primary-foreground/80"
                : "text-muted-foreground",
            )}
          >
            {count}
          </Span>
        </Link>
      ))}
    </Nav>
  );
}

export function TanstackPage({
  locale,
  category: active,
  onNewsletterList,
  hasNewsletter,
}: BlogIndexPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const appName = configT("appName");

  const { t: compareT } = compareScopedTranslation.scopedT(locale);
  const { t: diaryT } = diaryScopedTranslation.scopedT(locale);
  const { t: faqT } = faqScopedTranslation.scopedT(locale);
  const postCards = listBlogPostCards(locale);
  const toCardData = (card: BlogPostCard): BlogCardData => ({
    href: `/${locale}${card.path}`,
    date: card.date,
    title: card.title,
    category: card.category,
    excerpt: card.excerpt,
    readTime: card.readTime,
    pinned: isPinnedBlogPost(card.slug),
  });
  // Standing pages, not dated posts: they close the list of their category.
  const compareCard: BlogCardData = {
    href: `/${locale}${COMPARE_HUB_PATH}`,
    date: formatCompareDate(COMPARE_CHECKED_DATE, locale),
    title: compareT("links.hub"),
    category: "alternatives",
    pinned: false,
    excerpt: compareT("links.hubDesc"),
    readTime: compareT("hub.hero.readTime"),
  };
  const faqCard: BlogCardData = {
    href: `/${locale}${UNCENSORED_AI_FAQ_PATH}`,
    date: undefined,
    title: faqT("hero.title"),
    category: "chat",
    pinned: false,
    excerpt: faqT("card"),
    readTime: faqT("hero.readTime"),
  };
  const earnCard: BlogCardData = {
    href: `/${locale}/story/earn`,
    date: undefined,
    title: t("posts.referralLanding.title", getReferralRateParams(locale)),
    category: "earning",
    pinned: false,
    excerpt: t("posts.referralLanding.excerpt"),
    readTime: t("posts.referralLanding.readTime"),
  };
  const standing = [compareCard, faqCard, earnCard];
  const cardsIn = (category: BlogCategory | null): BlogCardData[] => [
    ...selectBlogPosts(postCards, category).map(toCardData),
    ...standing.filter(
      (card) => category === null || card.category === category,
    ),
  ];
  const options = [null, ...BLOG_CATEGORIES].map((category) => ({
    category,
    title:
      category === null
        ? t("labels.allPosts")
        : t(`categories.${category}.title`),
    count: cardsIn(category).length,
  }));

  const readMore = t("labels.readMore");

  return (
    <Div className="min-h-screen bg-background">
      <JsonLd
        id="blog-index-structured-data"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildBreadcrumbList(locale, [
              { name: t("page.title"), path: BLOG_PATH },
            ]),
            buildItemList(
              locale,
              selectBlogPosts(postCards, null).map(({ title, path }) => ({
                name: title,
                path,
              })),
            ),
          ],
        }}
      />
      <PageHero
        eyebrow={
          active === null
            ? t("labels.allPosts")
            : t(`categories.${active}.title`)
        }
        eyebrowIcon={BookOpen}
        title={t("page.title")}
        subtitle={t("page.subtitle", { appName })}
      />

      <Section className="pt-6 pb-12 md:pt-10 md:pb-20">
        <Div className={CONTAINER}>
          <CategoryFilter
            locale={locale}
            active={active}
            options={options}
            label={t("labels.categories")}
          />
          {active !== null && (
            <P className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {t(`categories.${active}.intro`)}
            </P>
          )}
          {active === null && (
            <P className="mt-4 text-base leading-relaxed text-muted-foreground">
              {diaryT("page.blogTeaser")}{" "}
              <Link
                href={`/${locale}${DIARY_PATH}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {diaryT("page.blogLink")}
              </Link>
            </P>
          )}
          <Div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {cardsIn(active).map((post) => (
              <PostCard
                key={post.href}
                post={post}
                locale={locale}
                readMore={readMore}
                pinnedLabel={t("labels.pinned")}
              />
            ))}
          </Div>
        </Div>
      </Section>

      {onNewsletterList ? (
        <CtaBand
          title={t("cta.subscribedTitle")}
          subtitle={t("cta.subscribedSubtitle")}
          actions={
            <Cta
              href={`/${locale}/story/framework`}
              label={t("cta.framework")}
            />
          }
        />
      ) : (
        hasNewsletter && (
          <CtaBand
            title={t("cta.title")}
            subtitle={t("cta.subtitle")}
            actions={
              <>
                <Cta
                  href={`/${locale}/story/newsletter`}
                  label={t("cta.newsletter")}
                  icon={Mail}
                />
                <Cta
                  href={`/${locale}/story/framework`}
                  label={t("cta.framework")}
                  variant="secondary"
                />
              </>
            }
          />
        )
      )}
    </Div>
  );
}

export default async function BlogIndexPage(
  props: Props,
): Promise<JSX.Element> {
  const data = await tanstackLoader(props);
  return <TanstackPage {...data} />;
}
