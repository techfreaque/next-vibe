/* eslint-disable i18next/no-literal-string */
import "server-only";

import { promptToolFilter } from "../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../ai-stream/system-prompt/types";
import { formatFavoritesSummary } from "./favorites-formatter";

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const favoritesFragment: SystemPromptFragment = {
  id: "favorites",
  placement: "trailing",
  priority: 300,
  build: async (params) => {
    const { user, logger, locale, isIncognito, isExposedFolder } = params;
    const userId = user.isPublic ? undefined : user.id;

    if (isIncognito || isExposedFolder || !userId) {
      return null;
    }

    try {
      const { ChatFavoritesRepository } = await import("./repository");
      const favorites = await ChatFavoritesRepository.loadFavoritesItems({
        userId,
        locale,
        logger,
      });

      const mayCall = params.toolsDisabled
        ? (): boolean => false
        : await promptToolFilter(params);
      return formatFavoritesSummary(favorites, mayCall);
    } catch (error) {
      logger.error("Failed to load favorites for system prompt", {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  },
};
