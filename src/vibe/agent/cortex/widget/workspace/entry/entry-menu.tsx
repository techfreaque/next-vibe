"use client";

import { isAutomaticMediaFile } from "next-vibe/agent/cortex/_shared/cortex-nav";
import { isOwnCortexPath } from "next-vibe/agent/cortex/_shared/roots";
import { scopedTranslation } from "next-vibe/agent/cortex/widget/i18n";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";
import type { JSX } from "react";

import { type CortexEntry, isDirEntry } from "../workspace-types";
import { realHref } from "./real-href";

export type EntryAction =
  | "pick"
  | "asText"
  | "rename"
  | "move"
  | "copy"
  | "copyPath"
  | "copyText"
  | "download"
  | "pin"
  | "unpin"
  | "keep"
  | "delete";

const LOOK = {
  asText: { icon: "file-text", label: "actions.asText" },
  pick: { icon: "square-check", label: "actions.pick" },
  rename: { icon: "pencil", label: "actions.rename" },
  move: { icon: "folder-input", label: "actions.move" },
  copy: { icon: "copy", label: "actions.copy" },
  pin: { icon: "pin", label: "actions.pin" },
  unpin: { icon: "pin-off", label: "actions.unpin" },
  keep: { icon: "archive", label: "actions.keep" },
  download: { icon: "download", label: "actions.download" },
  copyPath: { icon: "link", label: "actions.copyPath" },
  copyText: { icon: "copy", label: "file.copyText" },
  delete: { icon: "trash", label: "actions.delete" },
} as const satisfies Record<EntryAction, { icon: IconKey; label: string }>;

/** What works on what is loaded already. The rest needs a connection. */
const WITHOUT_CONNECTION: ReadonlySet<EntryAction> = new Set([
  "pick",
  "asText",
  "copyPath",
  "copyText",
]);

/** What a person can do with an entry, in the same order everywhere. */
export function actionsFor(
  entry: CortexEntry,
  /** The entry stands in a list where several can be chosen. */
  canPick: boolean,
): EntryAction[] {
  const isFile = !isDirEntry(entry);
  const own =
    isOwnCortexPath(entry.entryPath) &&
    entry.entryPath.split("/").filter(Boolean).length > 1;
  return [
    ...(realHref(entry.entryPath) ? (["asText"] as const) : []),
    ...(own && canPick ? (["pick"] as const) : []),
    ...(own ? (["rename", "move"] as const) : []),
    ...(own ? (["copy"] as const) : []),
    ...(entry.pinned === undefined
      ? []
      : [entry.pinned ? ("unpin" as const) : ("pin" as const)]),
    ...(isAutomaticMediaFile(entry.entryPath) ? (["keep"] as const) : []),
    ...(isFile ? (["copyText"] as const) : []),
    ...(isFile || isOwnCortexPath(entry.entryPath)
      ? (["download"] as const)
      : []),
    "copyPath",
    ...(own ? (["delete"] as const) : []),
  ];
}

export function EntryMenu({
  entry,
  name,
  locale,
  onAction,
  canPick = false,
  onEdit,
  className,
}: {
  entry: CortexEntry;
  name: string;
  locale: CountryLanguage;
  onAction: (action: EntryAction, entry: CortexEntry) => void;
  canPick?: boolean;
  /** Where writing in it is not the first thing to do. */
  onEdit?: () => void;
  className?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const connected = useIsOnline();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="unset"
          aria-label={t("actions.more", { name })}
          title={t("actions.more", { name })}
          className={cn("h-8 w-8 shrink-0 text-muted-foreground", className)}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {connected ? null : (
          <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
            {t("needsConnection")}
          </DropdownMenuLabel>
        )}
        {onEdit ? (
          <DropdownMenuItem onSelect={onEdit} className="gap-2">
            <Icon icon="pencil" className="h-4 w-4" />
            {t("file.edit")}
          </DropdownMenuItem>
        ) : null}
        {actionsFor(entry, canPick).map((action) => (
          <EntryMenuItem
            key={action}
            action={action}
            locale={locale}
            onSelect={() => onAction(action, entry)}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function EntryMenuItem({
  action,
  locale,
  onSelect,
}: {
  action: EntryAction;
  locale: CountryLanguage;
  onSelect: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { icon, label } = LOOK[action];
  const connected = useIsOnline();
  return (
    <>
      {action === "delete" ? <DropdownMenuSeparator /> : null}
      <DropdownMenuItem
        onSelect={onSelect}
        disabled={!connected && !WITHOUT_CONNECTION.has(action)}
        className={cn("gap-2", action === "delete" && "text-destructive")}
      >
        <Icon icon={icon} className="h-4 w-4" />
        {t(label)}
      </DropdownMenuItem>
    </>
  );
}
