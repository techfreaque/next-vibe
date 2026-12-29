import type * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import type { StyleType } from "../utils/style-type";

export type ListItemProps = {
  avatar?: React.ReactNode;
  title: string;
  subtitle?: string;
  badges?: React.ReactNode;
  meta?: React.ReactNode;
  /** Always visible at the right edge, such as an amount. */
  trailing?: React.ReactNode;
  actions?: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
  /** Shows a long title on several lines, for a sentence instead of a name. */
  wrapTitle?: boolean;
  /** Keep descriptive facts readable when there is no separate column. */
  wrapSubtitle?: boolean;
} & StyleType;

/** The buttons of a row act alone; only the rest of the row opens the record. */
const cameFromActions = (target: EventTarget): boolean =>
  target instanceof Element && !!target.closest("[data-list-item-actions]");

export function ListItem({
  avatar,
  title,
  subtitle,
  badges,
  meta,
  trailing,
  actions,
  onClick,
  selected = false,
  wrapTitle = false,
  wrapSubtitle = false,
  className,
  style,
}: ListItemProps): React.JSX.Element {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-lg border p-3 transition-colors",
        onClick && "cursor-pointer hover:bg-accent/50",
        selected && "bg-accent border-accent-foreground/20",
        className,
      )}
      style={style}
      {...(onClick
        ? {
            onClick: (e: React.MouseEvent<HTMLElement>) => {
              if (!cameFromActions(e.target)) {
                onClick();
              }
            },
            onKeyDown: (e: React.KeyboardEvent) => {
              // A button inside the row handles its own keys.
              if (
                e.target === e.currentTarget &&
                (e.key === "Enter" || e.key === " ")
              ) {
                e.preventDefault();
                onClick();
              }
            },
            role: "button" as const,
            tabIndex: 0,
          }
        : {})}
    >
      {avatar ? <div className="flex-shrink-0">{avatar}</div> : null}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn("font-semibold text-sm", !wrapTitle && "truncate")}
          >
            {title}
          </span>
          {badges}
        </div>
        {subtitle ? (
          <div
            className={cn(
              "text-xs text-muted-foreground mt-0.5",
              wrapSubtitle ? "wrap-anywhere" : "truncate",
            )}
          >
            {subtitle}
          </div>
        ) : null}
        {meta ? (
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
            {meta}
          </div>
        ) : null}
      </div>
      {trailing ? <div className="flex-shrink-0">{trailing}</div> : null}
      {actions ? (
        <div
          data-list-item-actions
          className="flex items-center gap-1 flex-shrink-0"
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
ListItem.displayName = "ListItem";
