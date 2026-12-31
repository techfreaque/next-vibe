/**
 * Public Skill Landing Page
 * URL: /[locale]/skill/[skillId]   (variant URLs: /skill/<skill>__<variant>)
 *
 * Server-rendered "Launchpad" landing: who the skill is on the left, a start
 * card with model, real per-message price and content tier on the right,
 * first messages that open the chat, related skills. Everything a crawler
 * needs is in the initial HTML. The skills module owns the data and metadata; this
 * file stays thin so the client bundle never sees server code.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import type {
  SkillLandingPageData,
  SkillPageProps,
} from "next-vibe/agent/skills/[id]/landing/loader";
import type { JSX } from "react";

import {
  type SiteLayoutData,
  tanstackLoader as loadSiteLayout,
  TanstackPage as SiteLayoutPage,
} from "@/_pages/(unbottled)/story/layout";

import {
  loadSkillLandingPage,
  loadSkillPageMetadata,
  resolveSkillLandingRequest,
} from "./loader";
import { SkillLandingPage } from "./page-client";

export type { SkillLandingPageData };

interface SkillRouteData extends SkillLandingPageData {
  layout: Omit<SiteLayoutData, "children">;
}

export async function generateMetadata({
  params,
}: SkillPageProps): Promise<Metadata> {
  return loadSkillPageMetadata({ params });
}

export async function tanstackLoader({
  params,
  searchParams,
}: SkillPageProps): Promise<SkillRouteData> {
  const context = await resolveSkillLandingRequest({ params, searchParams });
  const [layout, data] = await Promise.all([
    loadSiteLayout({ params: Promise.resolve({ locale: context.locale }) }),
    loadSkillLandingPage(context),
  ]);
  return { ...data, layout };
}

export function TanstackPage(data: SkillRouteData): JSX.Element {
  return (
    <SiteLayoutPage
      {...data.layout}
      hideNewsletter={data.leadMagnetConfig !== null}
    >
      <SkillLandingPage {...data} />
    </SiteLayoutPage>
  );
}

export default async function SkillPage({
  params,
  searchParams,
}: SkillPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
