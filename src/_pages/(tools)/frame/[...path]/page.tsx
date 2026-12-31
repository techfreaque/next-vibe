/**
 * Vibe Frame Page
 *
 * Renders any next-vibe endpoint in isolation for iframe embedding.
 * This is a standard Next.js page - SSR + hydration handled by Next.js.
 *
 * URL: /[locale]/frame/[endpoint_identifier]
 * Query params: data, urlPathParams, theme, frameId, et
 *
 * Example: /en-US/frame/contact_POST?theme=dark&frameId=vf-abc123
 */

export const dynamic = "force-dynamic";

import { AI_STREAM_ALIAS } from "next-vibe/agent/ai-stream/stream/constants";
import { RootFolderPermissionsRepository } from "next-vibe/agent/chat/folders/[rootFolderId]/root-permissions/repository";
import type { RootFolderPermissions } from "next-vibe/agent/chat/hooks/context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { NOINDEX_FOLLOW_ROBOTS } from "next-vibe/core/i18n/core/metadata";
import { parseError } from "next-vibe/core/utils/parse-error";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { notFound } from "next-vibe/ui/lib/not-found";
import type { JSX } from "react";
import { z } from "zod";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { VibeFramePageClient } from "./page-client";

interface FramePageProps {
  params: Promise<{ locale: CountryLanguage; path: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function generateMetadata(): { robots: typeof NOINDEX_FOLLOW_ROBOTS } {
  return { robots: NOINDEX_FOLLOW_ROBOTS };
}

const themeSchema = z.enum(["light", "dark", "system"]);
const stringRecordSchema = z.record(z.string(), z.string());

export interface VibeFramePageData {
  locale: CountryLanguage;
  endpointId: string;
  frameId: string;
  theme: "light" | "dark" | "system";
  urlPathParams: Record<string, string>;
  data: Record<string, string>;
  user: JwtPayloadType;
  platform: Platform;
  chat: {
    rootFolderId: DefaultFolderId;
    permissions: RootFolderPermissions;
  } | null;
}

export async function tanstackLoader({
  params,
  searchParams,
}: FramePageProps): Promise<VibeFramePageData> {
  const { locale, path } = await params;
  const search = await searchParams;

  // The endpoint identifier is the path joined with underscores
  // e.g. /frame/contact_POST -> "contact_POST"
  // e.g. /frame/agent/chat/threads_GET -> "agent_chat_threads_GET"
  const endpointId = path.join("_");
  const endpoint = await getEndpoint(endpointId);
  if (endpoint === null) {
    notFound();
  }

  const frameId =
    (typeof search.frameId === "string" ? search.frameId : "") || "";
  const parsedTheme = themeSchema.safeParse(search.theme);
  const theme = parsedTheme.success ? parsedTheme.data : "system";

  const logger = createEndpointLogger(false, locale);

  let urlPathParams: Record<string, string> = {};
  if (typeof search.urlPathParams === "string") {
    try {
      const parsed = stringRecordSchema.safeParse(
        JSON.parse(search.urlPathParams),
      );
      if (parsed.success) {
        urlPathParams = parsed.data;
      }
    } catch (error) {
      // Ignore parse errors - frame renders with no path params
      logger.warn("Frame urlPathParams query param is not valid JSON", {
        page: "frame",
        operation: "parseUrlPathParams",
        endpointPath: path.join("/"),
        error: parseError(error).message,
      });
    }
  }

  let data: Record<string, string> = {};
  if (typeof search.data === "string") {
    try {
      const parsed = stringRecordSchema.safeParse(JSON.parse(search.data));
      if (parsed.success) {
        data = parsed.data;
      }
    } catch (error) {
      // Ignore parse errors - frame renders with no prefilled data
      logger.warn("Frame data query param is not valid JSON", {
        page: "frame",
        operation: "parseData",
        endpointPath: path.join("/"),
        error: parseError(error).message,
      });
    }
  }

  // Resolve user from session cookies (creates lead if needed)
  const user: JwtPayloadType = await AuthRepository.getAuthMinimalUser(
    [],
    { platform: Platform.NEXT_PAGE, locale },
    logger,
  );
  let chat: VibeFramePageData["chat"] = null;
  if (endpoint.aliases?.includes(AI_STREAM_ALIAS)) {
    const rootFolderId = user.isPublic
      ? DefaultFolderId.INCOGNITO
      : DefaultFolderId.PRIVATE;
    const permissions =
      await RootFolderPermissionsRepository.getRootFolderPermissions(
        { rootFolderId },
        user,
        locale,
        logger,
      );
    chat = {
      rootFolderId,
      permissions: permissions.success
        ? permissions.data
        : { canCreateThread: false, canCreateFolder: false },
    };
  }

  return {
    locale,
    endpointId,
    frameId,
    theme,
    urlPathParams,
    data,
    user,
    platform: Platform.NEXT_PAGE,
    chat,
  };
}

export function TanstackPage({
  endpointId,
  locale,
  frameId,
  theme,
  urlPathParams,
  data,
  user,
  platform,
  chat,
}: VibeFramePageData): JSX.Element {
  return (
    <VibeFramePageClient
      endpointId={endpointId}
      locale={locale}
      frameId={frameId}
      theme={theme}
      urlPathParams={urlPathParams}
      data={data}
      user={user}
      platform={platform}
      chat={chat}
    />
  );
}

export default async function VibeFramePage({
  params,
  searchParams,
}: FramePageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
