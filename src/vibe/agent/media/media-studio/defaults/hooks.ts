"use client";

/**
 * Saved Studio defaults on the client: used by the Studio forms
 * (/media-studio/image, /media-studio/video) outside this endpoint's own widget.
 */

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useCallback, useState } from "react";

import { EMPTY_STUDIO_DEFAULTS, type StudioDefaults } from "./apply";
import type {
  StudioDefaultsResponseOutput,
  StudioDefaultsSaveRequestOutput,
} from "./definition";
import studioDefaultsEndpoints from "./definition";

/** The account's saved Studio defaults; empty for guests and while loading. */
export function useStudioDefaults(
  user: JwtPayloadType,
  logger: EndpointLogger,
): StudioDefaults {
  const endpoint = useEndpoint(
    { GET: studioDefaultsEndpoints.GET },
    { read: { queryOptions: { enabled: !user.isPublic } } },
    logger,
    user,
  );
  return endpoint.read?.data ?? EMPTY_STUDIO_DEFAULTS;
}

export interface UseStudioDefaultsSaveReturn {
  isSaving: boolean;
  save: (
    data: StudioDefaultsSaveRequestOutput,
  ) => Promise<ResponseType<StudioDefaultsResponseOutput>>;
}

export function useStudioDefaultsSave(
  user: JwtPayloadType,
  logger: EndpointLogger,
): UseStudioDefaultsSaveReturn {
  const { locale } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const save = useCallback(
    async (
      data: StudioDefaultsSaveRequestOutput,
    ): Promise<ResponseType<StudioDefaultsResponseOutput>> => {
      setIsSaving(true);
      const result = await apiClient.mutate(
        studioDefaultsEndpoints.POST,
        logger,
        user,
        data,
        undefined,
        locale,
      );
      setIsSaving(false);
      return result;
    },
    [logger, user, locale],
  );
  return { isSaving, save };
}
