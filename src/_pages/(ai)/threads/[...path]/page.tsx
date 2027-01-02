/**
 * Catch-all route for threads with nested folder support
 * Handles:
 * - /threads/[rootId] - Root folder view
 * - /threads/[rootId]/[sub1]/[sub2]/... - Nested folder view
 * - /threads/[rootId]/[sub1]/.../[threadId] - Thread view
 *
 * Sets up ChatNavigationProvider + ChatBootProvider with server-prefetched data,
 * then delegates all UI to the ai-stream widget via EndpointsPage.
 */

export const dynamic = "force-dynamic";

import type { Metadata } from "next";
import { isDefaultFolderId } from "next-vibe/agent/chat/config";
import { NEW_MESSAGE_ID } from "next-vibe/agent/chat/enum";
import type { FolderContentsResponseOutput } from "next-vibe/agent/chat/folder-contents/[rootFolderId]/definition";
import { scopedTranslation as folderContentsScopedTranslation } from "next-vibe/agent/chat/folder-contents/[rootFolderId]/i18n";
import type { FolderListResponseOutput } from "next-vibe/agent/chat/folders/[rootFolderId]/definition";
import { scopedTranslation as foldersScopedTranslation } from "next-vibe/agent/chat/folders/[rootFolderId]/i18n";
import { RootFolderPermissionsRepository } from "next-vibe/agent/chat/folders/[rootFolderId]/root-permissions/repository";
import type { RootFolderPermissions } from "next-vibe/agent/chat/hooks/context";
import { requirePublicFolderConsent } from "next-vibe/agent/chat/permissions/public-access";
import type { PublicFeedGetResponseOutput } from "next-vibe/agent/chat/public-feed/definition";
import { scopedTranslation as publicFeedScopedTranslation } from "next-vibe/agent/chat/public-feed/i18n";
import type { ChatSettingsGetResponseOutput } from "next-vibe/agent/chat/settings/definition";
import { scopedTranslation as settingsScopedTranslation } from "next-vibe/agent/chat/settings/i18n";
import { isUuid } from "next-vibe/agent/chat/slugify";
import type { MessageListResponseOutput } from "next-vibe/agent/chat/threads/[threadId]/messages/definition";
import { scopedTranslation as messagesScopedTranslation } from "next-vibe/agent/chat/threads/[threadId]/messages/i18n";
import type { PathGetResponseOutput } from "next-vibe/agent/chat/threads/[threadId]/messages/path/definition";
import { scopedTranslation as pathScopedTranslation } from "next-vibe/agent/chat/threads/[threadId]/messages/path/i18n";
import type { ThreadListResponseOutput } from "next-vibe/agent/chat/threads/definition";
import { scopedTranslation as threadsScopedTranslation } from "next-vibe/agent/chat/threads/i18n";
import {
  getThreadIdForServerPrefetch,
  parseChatUrl,
} from "next-vibe/agent/chat/threads/url-parser";
import type { UncensoredConsentStatus } from "next-vibe/agent/models/uncensored-consent/definition";
import { scopedTranslation as consentScopedTranslation } from "next-vibe/agent/models/uncensored-consent/i18n";
import type { SkillGetResponseOutput } from "next-vibe/agent/skills/[id]/definition";
import { SkillOwnershipType } from "next-vibe/agent/skills/enum";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  canonicalPageUrl,
  NOINDEX_FOLLOW_ROBOTS,
} from "next-vibe/core/i18n/core/metadata";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { VibeMode } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { scopedTranslation as userScopedTranslation } from "next-vibe/identity/user/i18n";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { headers } from "next-vibe/ui/lib/headers";
import { notFound } from "next-vibe/ui/lib/not-found";
import { redirect } from "next-vibe/ui/lib/redirect";
import type { JSX } from "react";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { REQUEST_ID_HEADER_NAME } from "@/env/constants";

import { ThreadsPageClient } from "./page-client";

interface ThreadsPathPageProps {
  params: Promise<{
    locale: CountryLanguage;
    path: string[];
  }>;
  searchParams: Promise<{
    message?: string;
    /** Composer prefill + model (see use-query-prefill) - kept across redirects. */
    q?: string;
    model?: string;
    /** Skill to start the chat with (skill landing page "Try it now"). */
    skill?: string;
    /** Referral code carried from a creator or skill link. */
    ref?: string;
  }>;
}

/**
 * Chat app pages (every root folder, thread and new-chat URL, including the
 * public feed) are crawlable but never indexed. Public pages link here from
 * every nav bar and model page, so blocking them in robots.txt only produced
 * "Indexed, though blocked by robots.txt".
 */
export async function generateMetadata({
  params,
}: ThreadsPathPageProps): Promise<Metadata> {
  const { locale, path } = await params;
  const publicFolderId: string = DefaultFolderId.PUBLIC;
  const canonicalPath =
    path[0] === publicFolderId ? "threads/public" : "threads/incognito/new";
  return {
    robots: NOINDEX_FOLLOW_ROBOTS,
    alternates: { canonical: canonicalPageUrl(locale, canonicalPath) },
  };
}

export interface ThreadsPathPageData {
  locale: CountryLanguage;
  /** Server clock before the first read below: the page's data holds every
   * event up to here, and its first subscriptions ask what came after. */
  readAt: number;
  user: JwtPayloadType | null;
  platform: Platform;
  /** undefined = balance load failed server-side (client retries; never a fake 0) */
  creditsToUse: CreditsGetResponseOutput | undefined;
  initialRootFolderId: DefaultFolderId;
  initialSubFolderId: string | null;
  initialThreadId: string | null;
  sharedLinkThreadId: string | null;
  rootFolderPermissions: RootFolderPermissions;
  leafMessageId: string | null;
  initialFoldersData: FolderListResponseOutput | null;
  initialThreadsData: ThreadListResponseOutput | null;
  initialMessagesData: MessageListResponseOutput | null;
  initialPathData: PathGetResponseOutput | null;
  initialSettingsData: ChatSettingsGetResponseOutput | null;
  initialSkillData: SkillGetResponseOutput | null;
  initialPublicFeedData: PublicFeedGetResponseOutput | null;
  initialPublicConsent: UncensoredConsentStatus | null;
  initialFolderContentsData: FolderContentsResponseOutput | null;
  initialSubFolderContentsData: FolderContentsResponseOutput | null;
}

export async function tanstackLoader({
  params,
  searchParams,
}: ThreadsPathPageProps): Promise<ThreadsPathPageData> {
  const readAt = Date.now();
  const { locale, path } = await params;
  const [root, ...segments] = path;
  if (
    !root ||
    !isDefaultFolderId(root) ||
    segments.some(
      (segment, index) =>
        !isUuid(segment) &&
        !(segment === NEW_MESSAGE_ID && index === segments.length - 1) &&
        !(segment === "folder" && index === 1 && segments.length === 2),
    )
  ) {
    notFound();
  }
  const resolvedSearchParams = await searchParams;
  const requestId = (await headers()).get(REQUEST_ID_HEADER_NAME);
  const logger = createEndpointLogger(
    false,
    locale,
    requestId && /^[a-z0-9_-]{8,64}$/i.test(requestId)
      ? { requestId }
      : undefined,
  );
  // Get authenticated user
  const userResponse = await UserRepository.getUserByAuth(
    {
      detailLevel: UserDetailLevel.MINIMAL,
      roles: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
    },
    locale,
    logger,
  );

  const user = userResponse.success ? userResponse.data : undefined;

  // Determine root folder early so we can redirect unauthenticated users
  // away from private/incognito folders before doing any DB work
  const {
    initialRootFolderId: earlyRootFolderId,
    initialThreadId: earlyThreadId,
  } = parseChatUrl(path);
  // A guest following a link to a real thread gets the sign-in gate (rendered
  // by the chat widget); only bare/new private routes redirect to incognito.
  const earlyHasRealThread =
    earlyThreadId !== null && earlyThreadId !== NEW_MESSAGE_ID;

  // Redirects must not drop a ?q= composer prefill
  const prefillParams = new URLSearchParams();
  if (resolvedSearchParams.q) {
    prefillParams.set("q", resolvedSearchParams.q);
  }
  if (resolvedSearchParams.model) {
    prefillParams.set("model", resolvedSearchParams.model);
  }
  if (resolvedSearchParams.skill) {
    prefillParams.set("skill", resolvedSearchParams.skill);
  }
  if (resolvedSearchParams.ref) {
    prefillParams.set("ref", resolvedSearchParams.ref);
  }
  const prefillQuery =
    prefillParams.size > 0 ? `?${prefillParams.toString()}` : "";
  const incognitoTarget = `/${locale}/threads/incognito/${NEW_MESSAGE_ID}${prefillQuery}`;

  if (
    user?.isPublic &&
    earlyRootFolderId === DefaultFolderId.PRIVATE &&
    !earlyHasRealThread
  ) {
    redirect(incognitoTarget);
  }

  if (!user) {
    return {
      locale,
      readAt,
      user: null,
      platform: Platform.NEXT_PAGE,
      // Unknown, never a fake 0 (a seeded 0 renders the out-of-credits card)
      creditsToUse: undefined,
      initialRootFolderId: DefaultFolderId.PRIVATE,
      initialSubFolderId: null,
      initialThreadId: null,
      sharedLinkThreadId: null,
      rootFolderPermissions: { canCreateThread: false, canCreateFolder: false },
      leafMessageId: null,
      initialFoldersData: null,
      initialThreadsData: null,
      initialMessagesData: null,
      initialPathData: null,
      initialSettingsData: null,
      initialSkillData: null,
      initialPublicFeedData: null,
      initialPublicConsent: null,
      initialFolderContentsData: null,
      initialSubFolderContentsData: null,
    };
  }

  if (
    coreEnv.NEXT_PUBLIC_VIBE_MODE === VibeMode.AGENT &&
    user.isPublic &&
    earlyRootFolderId !== DefaultFolderId.INCOGNITO
  ) {
    redirect(incognitoTarget);
  }

  const creditsResponse = user.leadId
    ? await Promise.all([
        import("@/credits/repository"),
        import("@/credits/i18n"),
      ]).then(([{ CreditRepository }, { scopedTranslation }]) =>
        CreditRepository.getCreditBalanceForUser(
          user,
          locale,
          logger,
          scopedTranslation.scopedT(locale).t,
        ),
      )
    : null;
  const initialCredits = creditsResponse?.success ? creditsResponse.data : null;

  // Parse URL server-side to get navigation state
  // This prevents hydration mismatch - URL is the single source of truth
  let { initialRootFolderId, initialSubFolderId, initialThreadId } =
    parseChatUrl(path);

  const rootAccess = await requirePublicFolderConsent(
    initialRootFolderId,
    user,
    logger,
    locale,
  );

  const lastSegment = segments.at(-1);
  if (
    user.isPublic &&
    initialRootFolderId === DefaultFolderId.PUBLIC &&
    lastSegment &&
    isUuid(lastSegment)
  ) {
    // Before the rules gate: the gate would answer 200 for a page that is gone.
    const { isPublicLinkOpenToGuests } =
      await import("next-vibe/agent/chat/permissions/permissions");
    if (!(await isPublicLinkOpenToGuests(lastSegment))) {
      notFound();
    }
  }

  let sharedLinkThreadId: string | null = null;
  if (
    initialRootFolderId === DefaultFolderId.SHARED &&
    initialThreadId &&
    isUuid(initialThreadId)
  ) {
    const { guestViewOfSharedAddress, onlyReadsByShareLink } =
      await import("next-vibe/agent/chat/threads/[threadId]/read-access");
    if (user.isPublic) {
      const view = await guestViewOfSharedAddress(initialThreadId, user);
      if (view === "missing") {
        notFound();
      }
      sharedLinkThreadId = view === "open" ? initialThreadId : null;
    } else if (
      await onlyReadsByShareLink(initialThreadId, user, logger, locale)
    ) {
      sharedLinkThreadId = initialThreadId;
    }
  }

  const folderLink = initialSubFolderId ?? initialThreadId;
  if (
    rootAccess.success &&
    !user.isPublic &&
    (initialRootFolderId === DefaultFolderId.BACKGROUND ||
      initialRootFolderId === DefaultFolderId.REMOTE) &&
    folderLink
  ) {
    const { resolveLegacyRunFolder } =
      await import("next-vibe/agent/chat/folders/standard");
    const moved = await resolveLegacyRunFolder(user.id, folderLink);
    if (moved) {
      const prefix = `/${locale}/threads/${moved.rootFolderId}`;
      redirect(
        moved.folderId
          ? `${prefix}/${moved.folderId}/${moved.id}`
          : `${prefix}/${moved.id}`,
      );
    }
  }

  // Disambiguate between thread IDs and folder IDs
  // Both are UUIDs, so we need to check the database to determine which one it is
  // This happens when URL is /threads/[rootId]/[uuid] - could be either a thread or a folder
  // SKIP for incognito mode - everything is localStorage-only, no server calls
  if (
    rootAccess.success &&
    initialThreadId &&
    !initialSubFolderId &&
    isUuid(initialThreadId) &&
    user &&
    initialRootFolderId !== DefaultFolderId.INCOGNITO
  ) {
    // Check if it's a thread first
    const { ThreadByIdRepository } =
      await import("next-vibe/agent/chat/threads/[threadId]/repository");
    const threadResponse = await ThreadByIdRepository.getThreadById(
      initialThreadId,
      user,
      locale,
      logger,
      initialRootFolderId,
    );

    if (!threadResponse.success) {
      // Not a thread, check if it's a folder
      const { FolderRepository } =
        await import("next-vibe/agent/chat/folders/subfolders/[subFolderId]/repository");
      const folderResponse = await FolderRepository.getFolder(
        user,
        { id: initialThreadId },
        logger,
        locale,
      );

      if (folderResponse.success) {
        // It's a folder! Correct the parsed values
        logger.debug("URL disambiguation: UUID is a folder, not a thread", {
          folderId: initialThreadId,
        });
        initialSubFolderId = initialThreadId;
        initialThreadId = null;
      } else if (
        threadResponse.errorType.errorKey ===
          ErrorResponseTypes.NOT_FOUND.errorKey &&
        folderResponse.errorType.errorKey ===
          ErrorResponseTypes.NOT_FOUND.errorKey &&
        getThreadIdForServerPrefetch(
          initialRootFolderId,
          initialThreadId,
          user.isPublic,
          sharedLinkThreadId,
        )
      ) {
        // A UUID can name either resource here. Once both lookups confirm it
        // is missing, the message prefetch would only repeat the thread miss.
        notFound();
      }
    }
  }

  // A failed load stays unknown (undefined) - seeding zeros here made the
  // composer claim "No credits left" whenever GET credits errored.
  const creditsToUse = initialCredits ?? undefined;

  // Compute root folder permissions server-side
  // This is stateless and based on user role + folder config
  let rootFolderPermissions: RootFolderPermissions = {
    canCreateThread: false,
    canCreateFolder: false,
  };
  if (rootAccess.success) {
    const permissionsResult =
      await RootFolderPermissionsRepository.getRootFolderPermissions(
        { rootFolderId: initialRootFolderId },
        user,
        locale,
        logger,
      );
    if (permissionsResult.success) {
      rootFolderPermissions = permissionsResult.data;
    }
  }

  // Handle redirects based on root folder type
  // For private/shared/incognito: redirect from root to /new
  // For public: redirect from /new to root
  if (
    (initialRootFolderId === DefaultFolderId.PRIVATE ||
      initialRootFolderId === DefaultFolderId.SHARED ||
      initialRootFolderId === DefaultFolderId.INCOGNITO) &&
    !initialThreadId &&
    !initialSubFolderId
  ) {
    redirect(
      `/${locale}/threads/${initialRootFolderId}/${NEW_MESSAGE_ID}${prefillQuery}`,
    );
  }

  // Prefetch initial sidebar + thread data server-side to avoid client-side fetch on mount.
  // Skip for incognito (localStorage-only).
  // This data is passed as initialData so pages render immediately without a fetch.
  const leafMessageId = resolvedSearchParams.message ?? null;

  let initialFoldersData: FolderListResponseOutput | null = null;
  let initialThreadsData: ThreadListResponseOutput | null = null;
  let initialMessagesData: MessageListResponseOutput | null = null;
  let initialPathData: PathGetResponseOutput | null = null;
  let initialSettingsData: ChatSettingsGetResponseOutput | null = null;
  let initialSkillData: SkillGetResponseOutput | null = null;
  let initialPublicFeedData: PublicFeedGetResponseOutput | null = null;
  let initialPublicConsent: UncensoredConsentStatus | null = null;
  let initialFolderContentsData: FolderContentsResponseOutput | null = null;
  let initialSubFolderContentsData: FolderContentsResponseOutput | null = null;

  if (rootAccess.success && initialRootFolderId !== DefaultFolderId.INCOGNITO) {
    const [
      { ChatFoldersRepository },
      { ThreadsRepository },
      { FolderContentsRepository },
    ] = await Promise.all([
      import("next-vibe/agent/chat/folders/[rootFolderId]/repository"),
      import("next-vibe/agent/chat/threads/repository"),
      import("next-vibe/agent/chat/folder-contents/[rootFolderId]/repository"),
    ]);

    const { t: foldersT } = foldersScopedTranslation.scopedT(locale);
    const { t: threadsT } = threadsScopedTranslation.scopedT(locale);
    const { t: messagesT } = messagesScopedTranslation.scopedT(locale);
    const { t: settingsT } = settingsScopedTranslation.scopedT(locale);
    const { t: pathT } = pathScopedTranslation.scopedT(locale);
    const { t: folderContentsT } =
      folderContentsScopedTranslation.scopedT(locale);

    const activeThreadIdForFetch = getThreadIdForServerPrefetch(
      initialRootFolderId,
      initialThreadId,
      user.isPublic,
      sharedLinkThreadId,
    );

    // Fetch folders, threads, messages, settings in parallel (settings needed to know the character)
    const [
      foldersResult,
      threadsResult,
      messagesResult,
      settingsResult,
      publicConsentResult,
    ] = await Promise.all([
      ChatFoldersRepository.getFolders(
        { rootFolderId: initialRootFolderId },
        user,
        foldersT,
        logger,
        locale,
      ),
      ThreadsRepository.listThreads(
        {
          rootFolderId: initialRootFolderId,
          subFolderId: initialSubFolderId ?? null,
          page: 1,
          limit: 50,
        },
        user,
        threadsT,
        logger,
        locale,
      ),
      activeThreadIdForFetch
        ? import("next-vibe/agent/chat/threads/[threadId]/messages/repository").then(
            ({ MessagesRepository }) =>
              MessagesRepository.listMessages(
                {
                  threadId: activeThreadIdForFetch,
                  rootFolderId: initialRootFolderId,
                },
                user,
                messagesT,
                logger,
                locale,
                { platform: Platform.NEXT_PAGE },
              ),
          )
        : Promise.resolve(null),
      user.isPublic
        ? Promise.resolve(null)
        : import("next-vibe/agent/chat/settings/repository").then(
            ({ ChatSettingsRepository }) =>
              ChatSettingsRepository.getSettings(user, logger, settingsT),
          ),
      // The gate of the public folder draws the chat only for an answer.
      initialRootFolderId === DefaultFolderId.PUBLIC
        ? import("next-vibe/agent/models/uncensored-consent/repository").then(
            ({ UncensoredConsentRepository }) =>
              UncensoredConsentRepository.getPublicFolderStatus(
                user,
                logger,
                consentScopedTranslation.scopedT(locale).t,
                locale,
              ),
          )
        : Promise.resolve(null),
    ]);

    if (foldersResult.success) {
      initialFoldersData = foldersResult.data;
    }
    if (threadsResult.success) {
      initialThreadsData = threadsResult.data;
    }
    if (
      (initialRootFolderId === DefaultFolderId.PRIVATE ||
        initialRootFolderId === DefaultFolderId.SHARED) &&
      !user.isPublic &&
      messagesResult?.success === false &&
      messagesResult.errorType === ErrorResponseTypes.FORBIDDEN
    ) {
      // The client already leaves another account's thread after a 403.
      // Leave before hydration can start the message, thread and vote reads.
      redirect(
        `/${locale}/threads/${initialRootFolderId}/${NEW_MESSAGE_ID}${prefillQuery}`,
      );
    }
    if (
      messagesResult &&
      !messagesResult.success &&
      messagesResult.errorType === ErrorResponseTypes.NOT_FOUND
    ) {
      notFound();
    }
    if (messagesResult && messagesResult.success) {
      initialMessagesData = messagesResult.data;
    }
    if (settingsResult && settingsResult.success) {
      initialSettingsData = settingsResult.data;
    }
    if (publicConsentResult?.success) {
      initialPublicConsent = publicConsentResult.data;
    }

    // Fetch path + character in parallel (character depends on settings, path depends on thread)
    const selectedSkill = initialSettingsData?.selectedSkill ?? null;

    const [pathResult, characterResult] = await Promise.all([
      activeThreadIdForFetch
        ? import("next-vibe/agent/chat/threads/[threadId]/messages/path/repository").then(
            ({ pathRepository }) =>
              pathRepository.getPath(
                { threadId: activeThreadIdForFetch },
                {
                  rootFolderId: initialRootFolderId,
                  leafMessageId: leafMessageId ?? undefined,
                },
                user,
                pathT,
                logger,
                locale,
              ),
          )
        : Promise.resolve(null),
      selectedSkill
        ? import("next-vibe/agent/skills/repository").then(
            ({ SkillsRepository }) =>
              SkillsRepository.getSkillById(
                { id: selectedSkill },
                user,
                logger,
                locale,
                "chat-selected-skill",
              ),
          )
        : Promise.resolve(null),
    ]);

    if (pathResult && pathResult.success) {
      initialPathData = pathResult.data;
    }
    if (characterResult && characterResult.success) {
      // The chat never shows the prompt, and a built-in skill's stays on the server.
      initialSkillData =
        characterResult.data.skillOwnership === SkillOwnershipType.SYSTEM
          ? { ...characterResult.data, systemPrompt: null }
          : characterResult.data;
    }

    // Fetch public feed data server-side when on the public folder with no active thread
    if (
      initialRootFolderId === DefaultFolderId.PUBLIC &&
      !activeThreadIdForFetch
    ) {
      const [{ PublicFeedRepository }, { FeedSortMode }] = await Promise.all([
        import("next-vibe/agent/chat/public-feed/repository"),
        import("next-vibe/agent/chat/public-feed/definition"),
      ]);
      const { t: publicFeedT } = publicFeedScopedTranslation.scopedT(locale);
      const publicFeedResult = await PublicFeedRepository.getFeed(
        { sortMode: FeedSortMode.HOT, page: 1, limit: 20 },
        user,
        publicFeedT,
        logger,
        locale,
      );
      if (publicFeedResult.success) {
        initialPublicFeedData = publicFeedResult.data;
      }
    }

    // Prefetch folder contents for the sidebar (avoids loading flash on mount).
    // When in a subfolder, fetch BOTH root-level (subFolderId: null) AND the
    // subfolder's contents in parallel - root seeds the top-level EndpointsPage,
    // subfolder seeds the expanded FolderRow's child EndpointsPage.
    const folderContentsPromises: [
      ReturnType<typeof FolderContentsRepository.getFolderContents>,
      Promise<Awaited<
        ReturnType<typeof FolderContentsRepository.getFolderContents>
      > | null>,
    ] = [
      FolderContentsRepository.getFolderContents(
        { rootFolderId: initialRootFolderId },
        { subFolderId: undefined }, // always fetch root level
        user,
        folderContentsT,
        logger,
        locale,
      ),
      initialSubFolderId
        ? FolderContentsRepository.getFolderContents(
            { rootFolderId: initialRootFolderId },
            { subFolderId: initialSubFolderId },
            user,
            folderContentsT,
            logger,
            locale,
          )
        : Promise.resolve(null),
    ];
    const [rootContentsResult, subFolderContentsResult] = await Promise.all(
      folderContentsPromises,
    );
    if (rootContentsResult.success) {
      initialFolderContentsData = rootContentsResult.data;
    }
    if (subFolderContentsResult && subFolderContentsResult.success) {
      initialSubFolderContentsData = subFolderContentsResult.data;
    }
  }

  // For incognito routes, settings and skill are not fetched above (localStorage-only).
  // But we still need the default skill data so SSR and client render the same
  // Selector button structure - otherwise React hydration fails and causes a blank flash.
  if (initialSkillData === null && !initialSettingsData?.selectedSkill) {
    const { buildDefaultSkillFacts } =
      await import("next-vibe/agent/skills/default-skills/_shared/default-skill-response");
    const thea = buildDefaultSkillFacts("thea", locale);
    initialSkillData = thea && { ...thea, systemPrompt: null };
  }

  return {
    locale,
    readAt,
    user,
    platform: Platform.NEXT_PAGE,
    creditsToUse,
    initialRootFolderId,
    initialSubFolderId,
    initialThreadId,
    sharedLinkThreadId,
    rootFolderPermissions,
    leafMessageId,
    initialFoldersData,
    initialThreadsData,
    initialMessagesData,
    initialPathData,
    initialSettingsData,
    initialSkillData,
    initialPublicFeedData,
    initialPublicConsent,
    initialFolderContentsData,
    initialSubFolderContentsData,
  };
}

export function TanstackPage(data: ThreadsPathPageData): JSX.Element {
  const { t: userT } = userScopedTranslation.scopedT(data.locale);

  if (!data.user) {
    return <Div>{userT("auth.errors.unknownError")}</Div>;
  }

  return <ThreadsPageClient {...data} user={data.user} />;
}

export default async function ThreadsPathPage({
  params,
  searchParams,
}: ThreadsPathPageProps): Promise<JSX.Element> {
  const data = await tanstackLoader({ params, searchParams });
  return <TanstackPage {...data} />;
}
