"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { Check } from "next-vibe/ui/components/icons/Check";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { cn } from "../../_shared/cn";
import { scopedTranslation } from "./i18n";

export interface RecordStatusOption {
  value: string;
  label: string;
}

/** Stages shown inline on wide screens; the rest sit in "More stages". */
const VISIBLE_STAGES = 5;

const arrow =
  "[clip-path:polygon(0_0,calc(100%-0.6rem)_0,100%_50%,calc(100%-0.6rem)_100%,0_100%,0.6rem_50%)] first:[clip-path:polygon(0_0,calc(100%-0.6rem)_0,100%_50%,calc(100%-0.6rem)_100%,0_100%)]";

/** Pick a window of stages around the current one, keeping the declared order. */
export function statusWindow(
  options: readonly RecordStatusOption[],
  value: string | null | undefined,
  size = VISIBLE_STAGES,
): { visible: RecordStatusOption[]; hidden: RecordStatusOption[] } {
  if (options.length <= size) {
    return { visible: [...options], hidden: [] };
  }
  const current = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const start = Math.min(
    Math.max(0, current - Math.floor(size / 2)),
    options.length - size,
  );
  const visible = options.slice(start, start + size);
  return {
    visible,
    hidden: options.filter((option) => !visible.includes(option)),
  };
}

/**
 * Odoo-style status bar: the workflow states of the record's status enum as
 * arrow segments, the current one highlighted. A stage is clickable when
 * `onSelect` is given and `canSelect` (if any) accepts it: the record's own
 * transition (send, approve, pay) or a declared status update.
 */
export function RecordStatusbar({
  locale,
  options,
  value,
  onSelect,
  canSelect,
  pendingValue,
  error,
  errorMessage,
}: {
  locale: CountryLanguage;
  options: readonly RecordStatusOption[];
  value: string | null | undefined;
  onSelect?: (value: string) => void;
  /** Stages a click can reach; without it every other stage is clickable. */
  canSelect?: (value: string) => boolean;
  pendingValue?: string;
  error?: boolean;
  /** The server's reason, shown instead of the generic failure line. */
  errorMessage?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (!options.length) {
    return null;
  }
  const { visible, hidden } = statusWindow(options, value);
  const reachable = (option: RecordStatusOption): boolean =>
    onSelect !== undefined &&
    option.value !== value &&
    (!canSelect || canSelect(option.value));
  const others = options.filter((option) => option.value !== value);
  const segment = (option: RecordStatusOption): JSX.Element => {
    const current = option.value === value;
    const pending = option.value === pendingValue;
    const label = (
      <>
        {pending && (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        )}
        <Span className="min-w-0 [overflow-wrap:anywhere]">{option.label}</Span>
      </>
    );
    const className = cn(
      "-ms-1.5 flex min-h-8 min-w-0 max-w-48 flex-row items-center gap-1.5 bg-muted px-5 py-1 text-sm leading-tight whitespace-normal text-muted-foreground first:ms-0 first:ps-3",
      arrow,
      current && "bg-primary/15 font-semibold text-primary",
      !current && "@max-2xl/rs:hidden",
    );
    if (!onSelect || !reachable(option)) {
      return (
        <Span
          key={option.value}
          className={className}
          {...(current ? { "aria-current": "step" } : {})}
        >
          {label}
        </Span>
      );
    }
    return (
      <Button
        key={option.value}
        type="button"
        variant="ghost"
        size="unset"
        title={t("setStatus", { status: option.label })}
        disabled={pendingValue !== undefined}
        className={cn(
          className,
          "rounded-none font-normal hover:bg-muted-foreground/15 hover:text-foreground",
        )}
        onClick={() => onSelect(option.value)}
      >
        {label}
      </Button>
    );
  };
  const menu = (
    items: readonly RecordStatusOption[],
    className: string,
  ): JSX.Element | null =>
    items.length > 0 ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="unset"
            aria-label={t("moreStages")}
            className={cn(
              "ms-1 h-8 gap-1 rounded-md px-2 text-sm font-normal text-muted-foreground",
              className,
            )}
          >
            <Span className="@2xl/rs:sr-only">{t("moreStages")}</Span>
            <ChevronDown className="size-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          {items.map((option) => (
            <DropdownMenuItem
              key={option.value}
              disabled={!reachable(option) || pendingValue !== undefined}
              onSelect={() => onSelect?.(option.value)}
            >
              <Check
                className={cn(
                  "size-3.5",
                  option.value !== value && "invisible",
                )}
                aria-hidden="true"
              />
              {option.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;
  return (
    <Div
      className="@container/rs flex min-w-0 flex-1 flex-row items-center justify-end"
      data-record-statusbar=""
    >
      {(error || errorMessage) && (
        <Span
          className="me-3 min-w-0 text-xs text-destructive [overflow-wrap:anywhere]"
          role="alert"
        >
          {errorMessage || t("statusFailed")}
        </Span>
      )}
      <Div className="flex min-w-0 flex-row items-stretch overflow-hidden">
        {visible.map(segment)}
      </Div>
      {menu(hidden, "hidden @2xl/rs:inline-flex")}
      {menu(others, "@2xl/rs:hidden")}
    </Div>
  );
}
