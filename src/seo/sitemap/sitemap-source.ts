/**
 * Runtime inputs of the sitemap: provider availability plus the public skill
 * pages (built-ins and published community skills from the DB) and
 * the refusal index question pages. Shared by
 * GET /sitemap.xml and the IndexNow submitter so both list the same URLs.
 */

import "server-only";

import {
  type AgentEnvAvailability,
  getEnvAvailability,
} from "next-vibe/agent/availability/env-availability";
import {
  REFUSED_PATH,
  refusedPath,
} from "next-vibe/agent/refusal-index/answers/paths";
import { refusedPagesOpen } from "next-vibe/agent/refusal-index/answers/preview";
import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";
import { DEFAULT_SKILLS } from "next-vibe/agent/skills/config";
import { SkillsRepository } from "next-vibe/agent/skills/repository";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SITE_SITEMAP_PAGES } from "@/generated/site/sitemap-pages";
import { refusedSeoLocales } from "@/seo/refused-pages";

import type {
  SitemapEntry,
  SitemapSkillPage,
  SitemapStoredPage,
} from "./build-sitemap";

const builtInSkillIds = new Set(DEFAULT_SKILLS.map(({ id }) => id));

async function listSkillPages(
  logger: EndpointLogger,
): Promise<SitemapSkillPage[]> {
  const pages: SitemapSkillPage[] =
    SkillsRepository.listPublicDefaultSkillIds().map((id) => ({
      id,
      updatedAt: null,
    }));
  const community = await SkillsRepository.listPublishedCommunitySkillPages(
    logger,
    defaultLocale,
  );
  if (community.success) {
    pages.push(
      ...community.data
        .filter(({ id, name }) => name.trim() && !builtInSkillIds.has(id))
        .map(({ id, updatedAt }) => ({ id, updatedAt })),
    );
  }
  return pages;
}

/** The question pages and their overview, in the languages a question has. */
export async function listQuestionPages(
  logger: EndpointLogger,
): Promise<SitemapEntry[]> {
  if (!refusedPagesOpen()) {
    return [];
  }
  const listed = await RefusalAnswersRepository.list(logger, defaultLocale);
  if (!listed.success || listed.data.questions.length === 0) {
    return [];
  }
  const { questions } = listed.data;
  const pages = questions.map((question) => ({
    path: refusedPath(question.slug),
    lastmod: question.updatedAt.slice(0, 10),
    locales: refusedSeoLocales([question]),
  }));
  const newest = pages
    .map(({ lastmod }) => lastmod)
    .reduce((latest, date) => (date > latest ? date : latest));
  return [
    {
      path: REFUSED_PATH,
      lastmod: newest,
      locales: refusedSeoLocales(questions),
    },
    ...pages,
  ];
}

export async function loadSitemapInputs(logger: EndpointLogger): Promise<{
  availability: AgentEnvAvailability;
  storedPages: SitemapStoredPage[];
}> {
  if (SITE_SITEMAP_PAGES !== null) {
    const [availability, paths] = await Promise.all([
      getEnvAvailability(),
      SITE_SITEMAP_PAGES(),
    ]);
    return {
      availability,
      storedPages: paths.map((path) => ({ path, lastmod: null })),
    };
  }
  const [availability, skillPages, questionPages] = await Promise.all([
    getEnvAvailability(),
    listSkillPages(logger),
    listQuestionPages(logger),
  ]);
  return {
    availability,
    storedPages: [...skillPages, ...questionPages],
  };
}
