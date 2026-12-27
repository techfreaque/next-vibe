"use client";

import { createContext, type ReactNode, useContext } from "react";

import type { FavoriteCard } from "./definition";

interface FavoriteSelectContextValue {
  onSelectFavorite: (item: FavoriteCard) => void;
  /** Current skillId in the local form - used to compute active state client-side */
  activeSkillId: string | null;
  /** Current modelId in the local form - used to compute active state client-side */
  activeModelId: string | null;
  /** The slot in use: two of one skill and model differ only here (null = none). */
  activeFavoriteId?: string | null;
  /** When true, hides the tab bar and settings gear (for embedding in other panels) */
  hideChrome: boolean;
}

const FavoriteSelectContext = createContext<FavoriteSelectContextValue | null>(
  null,
);

export function FavoriteSelectProvider({
  onSelectFavorite,
  activeSkillId,
  activeModelId,
  activeFavoriteId,
  hideChrome = false,
  children,
}: {
  onSelectFavorite: (item: FavoriteCard) => void;
  activeSkillId: string | null;
  activeModelId: string | null;
  activeFavoriteId?: string | null;
  hideChrome?: boolean;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <FavoriteSelectContext.Provider
      value={{
        onSelectFavorite,
        activeSkillId,
        activeModelId,
        activeFavoriteId,
        hideChrome,
      }}
    >
      {children}
    </FavoriteSelectContext.Provider>
  );
}

/**
 * Returns the override value when inside a FavoriteSelectProvider,
 * or null when used in the normal chat context (no provider in tree).
 */
export function useFavoriteSelectOverride(): FavoriteSelectContextValue | null {
  return useContext(FavoriteSelectContext);
}
