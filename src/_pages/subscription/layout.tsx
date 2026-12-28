export const dynamic = "force-dynamic";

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
import { Main } from "next-vibe/ui/components/main";
import { PageLayout } from "next-vibe/ui/components/page-layout";
import type { JSX, ReactNode } from "react";

import Footer from "@/_pages/story/_components/footer";
import { Navbar } from "@/_pages/story/_components/nav/navbar";
import { accountNavItems } from "@/_pages/user/_components/account-nav-items";
import type { AnswerAverages } from "@/credits/answer-averages";
import { AnswerAveragesContext } from "@/credits/answer-averages-context";
import { readAnswerAverages } from "@/credits/answer-averages-repository";
import { NewsletterStatusProvider } from "@/newsletter/_components/newsletter-status-provider";
import type { StatusGetResponseOutput } from "@/newsletter/status/definition";
import { NewsletterStatusRepository } from "@/newsletter/status/repository";
import { SubscriptionStatus } from "@/subscription/enum";

export interface SubscriptionLayoutData {
  locale: CountryLanguage;
  user: JwtPayloadType;
  userProfile: StandardUserType | undefined;
  hasSubscription: boolean;
  totalModelCount: number;
  projectUrl: string;
  /** Visitor's own newsletter status, so footer promos render right on SSR */
  newsletterStatus: StatusGetResponseOutput | undefined;
  /** What answers cost members; null when it could not be read. */
  answerAverages: AnswerAverages | null;
  children?: ReactNode;
}

export async function tanstackLoader({
  params,
}: {
  params: Promise<{ locale: CountryLanguage }>;
}): Promise<Omit<SubscriptionLayoutData, "children">> {
  const { locale } = await params;
  const logger = createEndpointLogger(false, locale);

  const user = await AuthRepository.getAuthMinimalUser(
    [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );

  let userProfile: StandardUserType | undefined = undefined;
  let hasSubscription = false;
  if (!user.isPublic) {
    // DB state only: webhooks keep it current. A live Stripe check here ran
    // on every page view of every subscriber.
    const [subscriptionResponse, userProfileResponse] = await Promise.all([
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
    ]);
    hasSubscription =
      subscriptionResponse.success &&
      subscriptionResponse.data.status === SubscriptionStatus.ACTIVE;

    userProfile = userProfileResponse.success
      ? userProfileResponse.data
      : undefined;
  }

  const isAdmin = !user.isPublic && user.roles.includes(UserRole.ADMIN);
  const { getEnvAvailability } =
    await import("next-vibe/agent/env-availability");
  const totalModelCount = getAvailableChatModelCount(
    isAdmin,
    await getEnvAvailability(),
  );

  const newsletterStatus = await NewsletterStatusRepository.getOwnStatusSafe(
    user,
    logger,
  );

  const answerAverages = await readAnswerAverages(logger);

  return {
    locale,
    user,
    userProfile,
    hasSubscription,
    totalModelCount,
    projectUrl: coreClientEnv.NEXT_PUBLIC_PROJECT_URL,
    newsletterStatus,
    answerAverages,
  };
}

export function TanstackPage({
  locale,
  user,
  userProfile,
  hasSubscription,
  totalModelCount,
  projectUrl,
  newsletterStatus,
  answerAverages,
  children,
}: SubscriptionLayoutData): JSX.Element {
  return (
    <NewsletterStatusProvider status={newsletterStatus}>
      <PageLayout scrollable={true}>
        <Main className="min-h-screen">
          <Navbar
            user={user}
            userProfile={userProfile}
            locale={locale}
            hasSubscription={hasSubscription}
            navigationItems={accountNavItems}
            totalModelCount={totalModelCount}
          />
          <AnswerAveragesContext.Provider value={answerAverages}>
            {children}
          </AnswerAveragesContext.Provider>
          <Footer
            locale={locale}
            projectUrl={projectUrl}
            totalModelCount={totalModelCount}
            isPublic={user.isPublic}
            user={user}
            userEmail={userProfile?.email}
            newsletterStatus={newsletterStatus}
          />
        </Main>
      </PageLayout>
    </NewsletterStatusProvider>
  );
}

interface SubscriptionLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: CountryLanguage }>;
}

export default async function SubscriptionLayoutServer({
  children,
  params,
}: SubscriptionLayoutProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params });
  return <TanstackPage {...data}>{children}</TanstackPage>;
}
