import "@fontsource-variable/bricolage-grotesque";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { JsonLd } from "next-vibe/ui/components/json-ld";
import { Link } from "next-vibe/ui/components/link";
import { Main } from "next-vibe/ui/components/main";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { STORY_DEMO_VISITOR } from "@/_pages/_components/samples/demo-visitor";
import type { BreadcrumbEntry } from "@/seo/breadcrumbs";
import { buildBreadcrumbList } from "@/seo/page-structured-data";
import { SHOW_WHEN_SIGNED_IN } from "@/user/signed-in-classes";
import { LocalePicker } from "@/vibe/ui/locale-picker";

import { scopedTranslation } from "../i18n";
import { scopedTranslation as industriesTranslation } from "../industries/i18n";
import {
  APPS_PATH,
  INDUSTRIES_PATH,
  PRICES_PATH,
  TECHNOLOGY_PATH,
} from "../offer";
import { FIELD_FACTS, FIELDS } from "./fields";
import { IndustriesMenu, MENU_ITEM } from "./industries-menu";
import { Wordmark } from "./mark";

const ACCOUNT_LINK =
  "inline-flex min-h-11 items-center px-2 text-sm text-muted-foreground hover:text-foreground";

export const CONTAINER = "mx-auto w-full max-w-[96rem] px-5 sm:px-8 lg:px-12";

const MENU = [
  ["apps", APPS_PATH],
  ["prices", PRICES_PATH],
] as const;

export const CONTACT_ID = "contact";
/** The section where the yellow note becomes an app. */
export const YOURS_ID = "your-app";

/**
 * The look of this site: petrol, and yellow for what belongs to the visitor:
 * their sentence and the app built from it. The other tokens are the ones of
 * the shared components, so everything inside follows them.
 */
export const THEME = cn(
  // The apps are made for somebody at work in them. Here somebody looks over
  // their shoulder: their small print gets the size of their text.
  "[--text-xs:0.875rem]",
  "[--site-yours:#ffc72c] [--site-ground:#0b4350] [--site-ground-line:#2b6570] [--site-paper:#ffffff] dark:[--site-yours:#f2bb2e] dark:[--site-ground:#0c323c] dark:[--site-ground-line:#28535d] dark:[--site-paper:#eceeec]",
  "[--color-background:#fcfcfb] [--color-foreground:#191b1c] [--color-card:#ffffff] [--color-card-foreground:#191b1c] [--color-popover:#ffffff] [--color-popover-foreground:#191b1c]",
  "[--color-muted:#f2f2f0] [--color-muted-foreground:#5b6062] [--color-border:#dcddda] [--color-input:#c9cbc7]",
  "[--color-primary:#0b5563] [--background-color-primary:#0b5563] [--color-primary-foreground:#ffffff] [--color-ring:#0b5563]",
  // Shared parts paint messages, running work and answers in Tailwind blue and slate.
  "[--color-blue-50:#e4edee] [--color-blue-200:#e4edee] [--color-blue-800:#0b5563] dark:[--color-blue-400:#6fbccb] dark:[--color-blue-950:#24393e]",
  "[--color-slate-700:#33383a] [--color-slate-900:#191b1c] dark:[--color-slate-300:#d6d9d9] dark:[--color-slate-50:#eeefee]",
  "dark:[--color-background:#131415] dark:[--color-foreground:#eeefee] dark:[--color-card:#1a1c1d] dark:[--color-card-foreground:#eeefee] dark:[--color-popover:#1a1c1d] dark:[--color-popover-foreground:#eeefee]",
  "dark:[--color-muted:#212425] dark:[--color-muted-foreground:#a3a8a9] dark:[--color-border:#303436] dark:[--color-input:#454a4c]",
  "dark:[--color-primary:#6fbccb] dark:[--background-color-primary:#17697a] dark:[--color-ring:#6fbccb]",
);

export function SiteFrame({
  locale,
  contact = false,
  crumbs,
  children,
}: {
  locale: CountryLanguage;
  /** The page ends with the enquiry. Elsewhere its button leads home. */
  contact?: boolean;
  /** The levels below the start page, this page last. */
  crumbs?: readonly BreadcrumbEntry[];
  children: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: industriesT } = industriesTranslation.scopedT(locale);
  const start = contact ? "" : `/${locale}`;
  return (
    <Div
      className={cn(THEME, "min-h-screen bg-background text-foreground")}
      data-testid="vibewerk-site"
    >
      <Link
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-card focus:px-4 focus:py-3"
      >
        {t("nav.toContent")}
      </Link>
      <Div className="sticky top-0 z-40 border-b border-border bg-background">
        <Div
          className={cn(
            CONTAINER,
            "flex h-16 items-center justify-between gap-2 max-sm:px-4 sm:gap-4",
          )}
        >
          <Link
            href={`/${locale}`}
            ariaLabel={t("nav.home")}
            className="inline-flex min-h-11 items-center"
          >
            <Wordmark nameClassName="max-sm:hidden" />
          </Link>
          <Nav
            aria-label={t("nav.label")}
            className="flex items-center gap-3 sm:gap-5 md:gap-8"
          >
            <MenuLink href={`/${locale}/${APPS_PATH}`}>
              {t("nav.apps")}
            </MenuLink>
            <IndustriesMenu
              label={t("nav.industries")}
              className={cn(THEME, "bg-card text-foreground")}
              items={FIELDS.map((field) => ({
                href: `/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`,
                label: industriesT(`items.${field}.name`),
              }))}
            />
            <MenuLink href={`/${locale}/${PRICES_PATH}`}>
              {t("nav.prices")}
            </MenuLink>
          </Nav>
          <Div className="flex items-center gap-1 sm:gap-2">
            <LocalePicker
              locale={locale}
              user={STORY_DEMO_VISITOR}
              surfaceClassName={THEME}
              showCurrency={false}
              closeOnChoice
            />
            <Link
              href={`/${locale}/user/settings`}
              className={cn(ACCOUNT_LINK, SHOW_WHEN_SIGNED_IN)}
            >
              {t("nav.account")}
            </Link>
            <Button asChild className="h-11 px-3 sm:px-5">
              <Link href={`${start}#${CONTACT_ID}`}>
                <Span className="sm:hidden">{t("nav.contactShort")}</Span>
                <Span className="max-sm:hidden">{t("nav.contact")}</Span>
              </Link>
            </Button>
          </Div>
        </Div>
      </Div>
      {crumbs ? (
        <JsonLd
          id="breadcrumb-structured-data"
          data={{
            "@context": "https://schema.org",
            ...buildBreadcrumbList(locale, crumbs),
          }}
        />
      ) : null}
      <Main id="content">{children}</Main>
      <Div className="border-t border-border">
        <Div
          className={cn(
            CONTAINER,
            "flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between",
          )}
        >
          <Wordmark />
          <Div className="grid grid-cols-3 gap-x-5 sm:flex sm:flex-wrap">
            {MENU.map(([item, path]) => (
              <FooterLink
                key={item}
                href={`/${locale}/${path}`}
                label={t(`nav.${item}`)}
              />
            ))}
            {FIELDS.map((field) => (
              <FooterLink
                key={field}
                href={`/${locale}/${INDUSTRIES_PATH}/${FIELD_FACTS[field].slug}`}
                label={industriesT(`items.${field}.name`)}
              />
            ))}
            <FooterLink
              href={`/${locale}/${TECHNOLOGY_PATH}`}
              label={t("footer.technology")}
            />
            <FooterLink
              href={`/${locale}/imprint`}
              label={t("footer.imprint")}
            />
            <FooterLink
              href={`/${locale}/privacy`}
              label={t("footer.privacy")}
            />
          </Div>
        </Div>
      </Div>
    </Div>
  );
}

function MenuLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}): JSX.Element {
  return (
    <Link href={href} className={MENU_ITEM}>
      {children}
    </Link>
  );
}

function FooterLink({
  href,
  label,
}: {
  href: string;
  label: string;
}): JSX.Element {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline-offset-4 hover:underline"
    >
      {label}
    </Link>
  );
}
