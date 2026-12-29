/* eslint-disable oxlint-plugin-jsx-capitalization/jsx-capitalization */
/**
 * Site chrome (navbar + footer) for the story and model pages.
 *
 * No route config here on purpose: a layout's `dynamic` applies to every page
 * below it, and Next lets a "force-static" anywhere in the tree blank
 * cookies() for the whole render (a static layout would sign every visitor
 * out of the dynamic home page). Each page opts in itself: static/ISR pages
 * export `dynamic = "force-static"` and render as a leadless guest; the chrome
 * then resolves the visitor on the client (site-session.tsx). Pages that read
 * the visitor on the server stay dynamic.
 */

import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import type { StandardUserType } from "next-vibe/identity/user/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Main } from "next-vibe/ui/components/main";
import { PageLayout } from "next-vibe/ui/components/page-layout";
import { cookies } from "next-vibe/ui/lib/headers";
import type { JSX, ReactNode } from "react";

import Footer from "@/_pages/story/_components/footer";
import { Navbar } from "@/_pages/story/_components/nav/navbar";
import { SiteSessionProvider } from "@/_pages/story/_components/site-session";
import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { NewsletterStatusProvider } from "@/newsletter/_components/newsletter-status-provider";
import type { StatusGetResponseOutput } from "@/newsletter/status/definition";
import { NewsletterStatusRepository } from "@/newsletter/status/repository";
import { SubscriptionStatus } from "@/subscription/enum";

import { navItems } from "../story/_components/nav/nav-constants";
import { SITE_FOOTER_ID } from "./constants";

export { SITE_FOOTER_ID } from "./constants";

export interface SiteLayoutData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  userProfile: StandardUserType | undefined;
  hasSubscription: boolean;
  totalModelCount: number;
  /** Model count an admin sees (for a session resolved on the client). */
  adminModelCount: number;
  /** Rendered without the visitor (static/ISR page): resolve on the client. */
  resolveOnClient: boolean;
  projectUrl: string;
  /** Visitor's own newsletter status, so footer promos render right on SSR */
  newsletterStatus: StatusGetResponseOutput | undefined;
  /** Hide the footer newsletter card (page has its own email form). */
  hideNewsletter?: boolean;
  children?: ReactNode;
}

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<SiteLayoutData, "children">> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);

  // No session and no lead cookie: a static page's one render for everyone
  // (cookies() is empty there), or a crawler/leadless document. Render the
  // leadless guest without any identity lookup, so a cached render never
  // creates a lead; the client resolves the real visitor.
  const jar = await cookies();
  const resolveOnClient =
    !jar.get(AUTH_TOKEN_COOKIE_NAME)?.value &&
    !jar.get(LEAD_ID_COOKIE_NAME)?.value;

  const [user, envAvailability] = await Promise.all([
    resolveOnClient
      ? AuthRepository.anonymousPublicUser()
      : AuthRepository.getAuthMinimalUser(
          [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
          { platform: Platform.NEXT_PAGE, locale },
          logger,
        ),
    getEnvAvailability(),
  ]);

  let userProfile: StandardUserType | undefined = undefined;
  let hasSubscription = false;
  let newsletterStatus: StatusGetResponseOutput | undefined = undefined;
  if (!user.isPublic) {
    // DB state only: webhooks keep it current. A live Stripe check here ran
    // on every page view of every subscriber.
    const [subscriptionResponse, userProfileResponse, ownNewsletterStatus] =
      await Promise.all([
        import("@/subscription/repository").then(({ SubscriptionRepository }) =>
          SubscriptionRepository.getSubscription(user.id, logger, locale, {
            syncWithProvider: false,
          }),
        ),
        UserRepository.getUserById(
          user.id,
          UserDetailLevel.STANDARD,
          locale,
          logger,
        ),
        NewsletterStatusRepository.getOwnStatusSafe(user, logger),
      ]);
    hasSubscription =
      subscriptionResponse.success &&
      subscriptionResponse.data.status === SubscriptionStatus.ACTIVE;

    userProfile = userProfileResponse.success
      ? userProfileResponse.data
      : undefined;
    newsletterStatus = ownNewsletterStatus;
  } else {
    newsletterStatus = await NewsletterStatusRepository.getOwnStatusSafe(
      user,
      logger,
    );
  }

  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const totalModelCount = getAvailableChatModelCount(isAdmin, envAvailability);

  return {
    locale,
    user,
    userProfile,
    hasSubscription,
    totalModelCount,
    adminModelCount: getAvailableChatModelCount(true, envAvailability),
    resolveOnClient,
    projectUrl: coreClientEnv.NEXT_PUBLIC_PROJECT_URL,
    newsletterStatus,
  };
}

export function TanstackPage({
  locale,
  user,
  userProfile,
  hasSubscription,
  totalModelCount,
  adminModelCount,
  resolveOnClient,
  projectUrl,
  newsletterStatus,
  hideNewsletter,
  children,
}: SiteLayoutData): JSX.Element {
  return (
    <SiteSessionProvider
      locale={locale}
      user={user}
      userProfile={userProfile}
      totalModelCount={totalModelCount}
      adminModelCount={adminModelCount}
      resolveOnClient={resolveOnClient}
    >
      <NewsletterStatusProvider
        status={newsletterStatus}
        verifyOnClient={resolveOnClient}
      >
        <PageLayout scrollable={true}>
          <Main className="min-h-screen ">
            <Navbar
              user={user}
              userProfile={userProfile}
              locale={locale}
              hasSubscription={hasSubscription}
              navigationItems={navItems}
              totalModelCount={totalModelCount}
            />
            {children}
            <Div id={SITE_FOOTER_ID}>
              <Footer
                locale={locale}
                projectUrl={projectUrl}
                totalModelCount={totalModelCount}
                adminModelCount={adminModelCount}
                isPublic={user.isPublic}
                user={user}
                userEmail={userProfile?.email}
                newsletterStatus={newsletterStatus}
                hideNewsletter={hideNewsletter}
              />
            </Div>
          </Main>
        </PageLayout>
      </NewsletterStatusProvider>
    </SiteSessionProvider>
  );
}

interface SiteLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}

export default async function SiteLayoutServer({
  children,
  params,
}: SiteLayoutProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
