"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Button } from "next-vibe/ui/components/button";
import { Lock } from "next-vibe/ui/components/icons/Lock";
import { Link } from "next-vibe/ui/components/link";
import { Nav } from "next-vibe/ui/components/nav";
import { Span } from "next-vibe/ui/components/span";
import { useSilentHistory } from "next-vibe/ui/hooks/use-navigation";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import { createContext, type JSX, useState } from "react";

import { DEFAULT_FOLDER_CONFIGS } from "../../../../../../chat/config";
import { NEW_MESSAGE_ID } from "../../../../../../chat/enum";
import { scopedTranslation as folders } from "../../../../../../chat/folders/[rootFolderId]/i18n";
import { FolderAccessModal } from "../../../../../../chat/folders/[rootFolderId]/widget/folder-access-modal";
import { useChatNavigationStore } from "../../../../../../chat/hooks/use-chat-navigation-store";
import { getFolderTourAttr, TOUR_DATA_ATTRS } from "../../data-attrs";
import { scopedTranslation } from "./i18n";
import { SIDEBAR_CONTROL_GAP, SIDEBAR_TILE, spaceTone } from "./palette";
import { spaceEntries, type SpaceEntry } from "./roots";

/** One-line hint under a switcher when a guest sees locked spaces. */
function LockedHint({
  locale,
  show,
  className,
  short = false,
}: {
  locale: CountryLanguage;
  show: boolean;
  className?: string;
  short?: boolean;
}): JSX.Element | null {
  if (!show) {
    return null;
  }
  return (
    <Span
      className={cn(
        "flex items-start justify-center gap-1.5 text-[11px] leading-snug text-muted-foreground [&>svg]:mt-0.5",
        className,
      )}
    >
      <Lock className="size-3 shrink-0" />
      <Span>
        {scopedTranslation
          .scopedT(locale)
          .t(short ? "lockedHintShort" : "lockedHint")}
      </Span>
    </Span>
  );
}

interface SpacesState {
  active: DefaultFolderId;
  entries: SpaceEntry[];
  name: (id: DefaultFolderId) => string;
  href: (id: DefaultFolderId) => string;
  select: (entry: SpaceEntry) => void;
  modal: JSX.Element | null;
}

/** Spaces that open on a new chat instead of a list. */
const composes = (id: DefaultFolderId): boolean =>
  id === DefaultFolderId.INCOGNITO ||
  id === DefaultFolderId.PRIVATE ||
  id === DefaultFolderId.SHARED;

function useSpaces(locale: CountryLanguage, user: JwtPayloadType): SpacesState {
  const active = useChatNavigationStore((s) => s.currentRootFolderId);
  const setNavigation = useChatNavigationStore((s) => s.setNavigation);
  const clearSearch = useChatNavigationStore((s) => s.setSidebarSearchQuery);
  const { pushState } = useSilentHistory();
  const [lockedId, setLockedId] = useState<DefaultFolderId | null>(null);
  const { t } = folders.scopedT(locale);
  const href = (id: DefaultFolderId): string =>
    `/${locale}/threads/${id}${composes(id) ? `/${NEW_MESSAGE_ID}` : ""}`;
  const select = ({ id, locked }: SpaceEntry): void => {
    if (locked) {
      setLockedId(id);
      return;
    }
    clearSearch("");
    setNavigation({
      currentRootFolderId: id,
      currentSubFolderId: null,
      activeThreadId: composes(id) ? NEW_MESSAGE_ID : null,
    });
    pushState(href(id));
  };
  return {
    active,
    entries: spaceEntries(user),
    name: (id) => t(`widget.config.foldersShort.${id}`),
    href,
    select,
    modal: lockedId ? (
      <FolderAccessModal
        open
        onOpenChange={(open) => !open && setLockedId(null)}
        folderId={lockedId}
        locale={locale}
      />
    ) : null,
  };
}

export const SidebarSpacesContext = createContext(false);

export function SegmentSpaces({
  locale,
  user,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
}): JSX.Element {
  const spaces = useSpaces(locale, user);
  const hasLocked = spaces.entries.some((entry) => entry.locked);
  const count = spaces.entries.length;
  // Six-column track: three tiles per row (span 2), four as 2x2 (span 3).
  // Five spaces keep the three-column rhythm; for guests the free sixth cell
  // explains the locked spaces. Every tile has the same size, labels fit.
  const span =
    count === 1
      ? "col-span-6"
      : count === 2 || count === 4
        ? "col-span-3"
        : "col-span-2";
  return (
    <Nav
      aria-label={scopedTranslation.scopedT(locale).t("locations")}
      data-tour={TOUR_DATA_ATTRS.ROOT_FOLDERS}
    >
      <Span className={cn("grid grid-cols-6", SIDEBAR_CONTROL_GAP)}>
        {spaces.entries.map((entry) => {
          const selected = entry.id === spaces.active;
          const entryTone = spaceTone(entry.id);
          const name = spaces.name(entry.id);
          const tour = getFolderTourAttr(entry.id);
          const className = cn(
            span,
            "relative min-w-0 flex-col gap-0.5 px-1 py-1.5 text-center text-[11px] font-medium leading-normal",
            SIDEBAR_TILE,
            selected
              ? cn(entryTone.tint, "border-transparent")
              : "text-muted-foreground hover:bg-accent",
            entry.locked && !selected && "border-dashed opacity-70",
          );
          const content = (
            <>
              <Span className="shrink-0">
                <Icon
                  icon={DEFAULT_FOLDER_CONFIGS[entry.id].icon}
                  className={cn("size-4", entry.locked && "opacity-60")}
                />
              </Span>
              <Span className="max-w-full truncate">{name}</Span>
            </>
          );
          if (entry.locked) {
            return (
              <Button
                key={entry.id}
                variant="ghost"
                size="unset"
                aria-pressed={selected}
                aria-label={name}
                title={name}
                data-tour={tour}
                onClick={() => spaces.select(entry)}
                className={className}
              >
                {content}
              </Button>
            );
          }
          return (
            <Button
              key={entry.id}
              asChild
              variant="ghost"
              size="unset"
              className={className}
            >
              <Link
                href={spaces.href(entry.id)}
                onNavigate={() => spaces.select(entry)}
                ariaLabel={name}
                ariaCurrent={selected ? "page" : undefined}
                title={name}
                dataAttributes={tour && { "data-tour": tour }}
              >
                {content}
              </Link>
            </Button>
          );
        })}
        {hasLocked && count % 3 !== 0 && count > 4 && (
          <LockedHint
            locale={locale}
            show
            short
            className="col-span-2 items-center justify-start px-1.5 text-left"
          />
        )}
      </Span>
      <LockedHint
        locale={locale}
        show={hasLocked && !(count % 3 !== 0 && count > 4)}
        className="pt-1.5"
      />
      {spaces.modal}
    </Nav>
  );
}
