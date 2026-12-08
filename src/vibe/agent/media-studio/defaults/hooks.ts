"use client";

/**
 * Saved Studio defaults on the client: used by the Studio forms
 * (/create/image, /create/video) outside this endpoint's own widget.
 */

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useCallback, useState } from "react";

import type {
  StudioDefaultsResponseOutput,
  StudioDefaultsSaveRequestOutput,
} from "./definition";
import studioDefaultsEndpoints from "./definition";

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
