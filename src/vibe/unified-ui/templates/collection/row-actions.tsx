"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { type JSX, useState } from "react";

import type { ResourceActionPlacement } from "../../../core/definition/resource-view";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { WidgetData } from "../../../core/utils/json";
import { Platform } from "../../../platforms/platforms";
import { cn } from "../../_shared/cn";
import {
  extractAllFields,
  withValueNonStrict,
} from "../../_shared/field-helpers";
import {
  useWidgetLogger,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { splitFormValues } from "../../hooks/split-form-values";
import { EndpointRenderer } from "../../renderers/web/EndpointRenderer";
import { LazyWidgetRenderer } from "../../renderers/web/LazyWidgetRenderer";
import { scopedTranslation } from "./i18n";
import type { ResourceLink } from "./resource-links";

/** One action on one record, from `view.actions` or a related record. */
export interface ResourceRowAction {
  id: string;
  label: string;
  placement: ResourceActionPlacement;
  /** Deletes the record: shown last, in red, and confirmed first. */
  destructive?: boolean;
  /** Keep this action on the compact list row, even when there is a preview. */
  showOnPhone?: true;
  /** Optional icon for an inline phone action with the full label accessible. */
  phoneIcon?: JSX.Element;
  run: () => void;
}

/**
 * How a row action runs, decided from the definition alone:
 * - `ask`: the target needs input the row cannot give, so a dialog asks for
 *   exactly those fields, rendered from the target definition.
 * - `confirm`: DELETE, confirmed first.
 * - `open`: GET, PATCH/PUT without `ask`, or an explicit action form.
 * - `run`: POST runs in place with the bound values.
 */
export type ResourceActionMode = "ask" | "confirm" | "open" | "run";

export function resourceActionMode(
  method: string,
  ask: readonly string[] | undefined,
  openForm?: true,
  confirm?: true,
): ResourceActionMode {
  if (ask?.length) {
    return "ask";
  }
  if (method === "DELETE" || confirm) {
    return "confirm";
  }
  if (openForm) {
    return "open";
  }
  return method === "POST" ? "run" : "open";
}

/** A row action waiting for the user's confirmation or input. */
export interface PendingResourceAction {
  label: string;
  record: string;
  link: ResourceLink;
  ask?: readonly string[];
}

/** Row buttons plus Odoo's overflow menu; clicks never open the row. */
export function ResourceRowActions({
  actions,
  name,
  locale,
  compact,
  phone,
}: {
  actions: readonly ResourceRowAction[];
  name: string;
  locale: CountryLanguage;
  compact?: boolean;
  phone?: boolean;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (actions.length === 0) {
    return null;
  }
  const buttons = actions.filter(
    (action) => action.placement === "button" && !action.destructive,
  );
  const menu = actions.filter((action) => !buttons.includes(action));
  const safe = menu.filter((action) => !action.destructive);
  const destructive = menu.filter((action) => action.destructive);
  return (
    <Div
      className="flex shrink-0 flex-row items-center justify-end gap-1"
      data-resource-row-actions=""
      role="presentation"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
    >
      {buttons.map((action) => (
        <Button
          key={action.id}
          type="button"
          variant="outline"
          size="unset"
          className={cn(
            "h-7 px-2 text-xs whitespace-nowrap",
            compact && "h-10 px-3 text-sm",
            phone && "size-11 p-0",
          )}
          onClick={action.run}
          aria-label={phone ? action.label : undefined}
          title={phone ? action.label : undefined}
        >
          {phone ? action.phoneIcon : action.label}
        </Button>
      ))}
      {menu.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="unset"
              className={cn(
                "size-7 p-0 text-muted-foreground",
                compact && "size-10",
              )}
              aria-label={t("rowActions", { name })}
              title={t("rowActions", { name })}
            >
              <MoreHorizontal className="size-4" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {safe.map((action) => (
              <DropdownMenuItem key={action.id} onSelect={action.run}>
                {action.label}
              </DropdownMenuItem>
            ))}
            {safe.length > 0 && destructive.length > 0 && (
              <DropdownMenuSeparator />
            )}
            {destructive.map((action) => (
              <DropdownMenuItem
                key={action.id}
                onSelect={action.run}
                className="text-destructive focus:text-destructive"
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </Div>
  );
}

function AskFields({
  link,
  ask,
  label,
  cancelLabel,
  busy,
  onCancel,
}: {
  link: ResourceLink;
  ask: readonly string[];
  label: string;
  cancelLabel: string;
  busy: boolean;
  onCancel: () => void;
}): JSX.Element {
  const fields = extractAllFields(link.endpoint.fields).filter(([key]) =>
    ask.includes(key),
  );
  return (
    <Div className="flex min-w-0 flex-col gap-4">
      {fields.map(([key, field]) => (
        <LazyWidgetRenderer
          key={key}
          fieldName={key}
          field={withValueNonStrict(field, undefined, null)}
        />
      ))}
      <Div className="flex flex-row flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button type="submit" disabled={busy} data-resource-action-submit="">
          {label}
        </Button>
      </Div>
    </Div>
  );
}

/**
 * Confirms a destructive action, or asks for the fields the target needs
 * beyond the row's values. `onRun` receives the request data to send.
 */
export function ResourceActionDialog({
  pending,
  locale,
  onRun,
  onClose,
}: {
  pending: PendingResourceAction;
  locale: CountryLanguage;
  onRun: (data: Record<string, WidgetData>) => Promise<boolean>;
  onClose: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const [busy, setBusy] = useState(false);
  const run = async (data: Record<string, WidgetData>): Promise<void> => {
    setBusy(true);
    const done = await onRun(data);
    setBusy(false);
    if (done) {
      onClose();
    }
  };
  const title = t("actionDialogTitle", {
    action: pending.label,
    name: pending.record,
  });
  if (!pending.ask?.length) {
    return (
      <AlertDialog
        open
        onOpenChange={(open) => {
          if (!open && !busy) {
            onClose();
          }
        }}
      >
        <AlertDialogContent className="max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base">{title}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("actionConfirmBody")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={busy}
            >
              {t("actionCancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busy}
              onClick={() => void run(pending.link.args.data)}
            >
              {pending.label}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }
  const { endpoint, args } = pending.link;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription className="sr-only">{title}</DialogDescription>
        </DialogHeader>
        <EndpointRenderer
          endpoint={endpoint}
          locale={locale}
          data={{ ...args.data, ...args.urlPathParams }}
          response={undefined}
          logger={logger}
          user={user}
          platform={Platform.NEXT_PAGE}
          isSubmitting={busy}
          onSubmit={(values) =>
            run({
              ...args.data,
              ...splitFormValues(endpoint, values).data,
            })
          }
          widget={
            <AskFields
              link={pending.link}
              ask={pending.ask}
              label={pending.label}
              cancelLabel={t("actionCancel")}
              busy={busy}
              onCancel={onClose}
            />
          }
        />
      </DialogContent>
    </Dialog>
  );
}
