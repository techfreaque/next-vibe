export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  metadataGenerator,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import { db } from "next-vibe/database";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import { authPageHref } from "@/user/public/login/callback-url";

import { AccountPage } from "../_components/account-page";
import { CONTACT_ID } from "../_components/frame";
import { CloudOrderStatus } from "../cloud/enum";
import { scopedTranslation } from "../cloud/i18n";
import type { CloudMineResponse } from "../cloud/mine/definition";
import { CloudMineRepository } from "../cloud/mine/repository";
import {
  type CloudOrderPrefill,
  CloudOrderRepository,
} from "../cloud/order/repository";
import { readCloudOffer } from "../cloud/shared/offer";
import { ORDER_PATH } from "../offer";
import { site } from "../site";
import { OrderPageClient } from "./page-client";

interface Props {
  params: Promise<{ locale: CountryLanguage }>;
}

export interface OrderPageData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  open: boolean;
  /** Set while the person has an order: its state takes the form's place. */
  mine: CloudMineResponse | null;
  prefill: CloudOrderPrefill;
}

export async function tanstackLoader({
  params,
}: Props): Promise<OrderPageData> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);
  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  const open = (await readCloudOffer(db)) !== null;
  if (user.isPublic) {
    return { locale, user, open, mine: null, prefill: {} };
  }
  const [mine, prefill] = await Promise.all([
    CloudMineRepository.readInstances(user, logger, locale),
    CloudOrderRepository.readPrefill(user.id),
  ]);
  const running = mine.success
    ? mine.data.instances.filter(
        ({ status }) => status !== CloudOrderStatus.ENDED,
      )
    : [];
  return {
    locale,
    user,
    open,
    mine: running.length > 0 ? { instances: running } : null,
    prefill,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const { t } = scopedTranslation.scopedT(locale);
  return metadataGenerator(locale, {
    path: ORDER_PATH,
    title: t("order.title", site),
    description: t("order.intro"),
    category: t("tags.cloud"),
    imageAlt: t("tags.cloud"),
    keywords: [t("tags.cloud")],
    additionalMetadata: { robots: NOINDEX_FOLLOW_ROBOTS },
  });
}

export function TanstackPage({
  locale,
  user,
  open,
  mine,
  prefill,
}: OrderPageData): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  if (mine) {
    return (
      <AccountPage locale={locale} title={t("mine.title")}>
        <OrderPageClient locale={locale} user={user} mine={mine} />
      </AccountPage>
    );
  }
  return (
    <AccountPage
      locale={locale}
      title={t("order.title", site)}
      intro={t("order.intro")}
    >
      {!open ? (
        <Notice
          title={t("order.closed.title")}
          text={t("order.closed.text")}
          primary={{
            href: `/${locale}#${CONTACT_ID}`,
            label: t("order.closed.action"),
          }}
        />
      ) : user.isPublic ? (
        <Notice
          title={t("order.signIn.title")}
          text={t("order.signIn.text")}
          primary={{
            href: authPageHref(locale, "signup", `/${locale}/${ORDER_PATH}`),
            label: t("order.signIn.create"),
          }}
          secondary={{
            href: authPageHref(locale, "login", `/${locale}/${ORDER_PATH}`),
            label: t("order.signIn.existing"),
          }}
        />
      ) : (
        <OrderPageClient locale={locale} user={user} prefill={prefill} />
      )}
    </AccountPage>
  );
}

interface NoticeLink {
  href: string;
  label: string;
}

function Notice({
  title,
  text,
  primary,
  secondary,
}: {
  title: string;
  text: string;
  primary: NoticeLink;
  secondary?: NoticeLink;
}): JSX.Element {
  return (
    <Div className="flex max-w-xl flex-col gap-4 rounded-lg border bg-card p-6">
      <P className="m-0 text-xl font-semibold">{title}</P>
      <P className="m-0 text-muted-foreground">{text}</P>
      <Div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild className="h-11 px-5">
          <Link href={primary.href}>{primary.label}</Link>
        </Button>
        {secondary && (
          <Button asChild variant="outline" className="h-11 px-5">
            <Link href={secondary.href}>{secondary.label}</Link>
          </Button>
        )}
      </Div>
    </Div>
  );
}

export default async function OrderPage({
  params,
}: Props): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data} />;
}
