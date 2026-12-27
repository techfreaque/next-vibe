/** The bell uses the same account collection as the full inbox. */

"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useState } from "react";

import listDefinitions, { type NotificationItem } from "./list/definition";
import readDefinitions from "./read/definition";
import unreadCountDefinitions from "./unread-count/definition";

const BELL_LIST_LIMIT = 8;

function needsNewSession(errorKey: string): boolean {
  return (
    errorKey === ErrorResponseTypes.AUTH_ERROR.errorKey ||
    errorKey === ErrorResponseTypes.FORBIDDEN.errorKey
  );
}

export interface UseNotificationBellReturn {
  unreadCount: number;
  items: NotificationItem[];
  isLoading: boolean;
  needsSignIn: boolean;
  setOpen: (open: boolean) => void;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export function useNotificationBell(
  user: JwtPayloadType,
  logger: EndpointLogger,
  locale: CountryLanguage,
): UseNotificationBellReturn {
  const [open, setOpen] = useState(false);
  const canRead =
    !user.isPublic &&
    permissionsRegistry.validateEndpointAccess(
      unreadCountDefinitions.GET,
      user,
      Platform.NEXT_API,
    ).allowed;
  const count = useEndpoint(
    unreadCountDefinitions,
    { read: { queryOptions: { enabled: canRead } } },
    logger,
    user,
  ).read;
  const list = useEndpoint(
    listDefinitions,
    {
      read: {
        initialState: { paginationInfo: { page: 1, limit: BELL_LIST_LIMIT } },
        queryOptions: {
          enabled: canRead && open,
          queryKey: `${buildKey<CreateApiEndpointAny>("query", listDefinitions.GET, undefined, logger)}-bell`,
        },
      },
    },
    logger,
    user,
  ).read;

  const responses = [count.response, list.response];
  const needsSignIn =
    !user.isPublic &&
    (!canRead ||
      responses.some(
        (result) =>
          result?.success === false &&
          needsNewSession(result.errorType.errorKey),
      ));

  const mark = async (data: { id?: string; all?: boolean }): Promise<void> => {
    await apiClient.mutate(
      readDefinitions.POST,
      logger,
      user,
      data,
      undefined,
      locale,
    );
  };

  return {
    unreadCount: needsSignIn ? 0 : (count.data?.unreadCount ?? 0),
    items: needsSignIn ? [] : (list.data?.notifications ?? []),
    isLoading: list.isLoading,
    needsSignIn,
    setOpen,
    markRead: (id) => mark({ id }),
    markAllRead: () => mark({ all: true }),
  };
}
