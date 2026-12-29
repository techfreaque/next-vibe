/**
 * Cortex Restore Version Widget (all platforms)
 * Form for a revisionId + the restored file and its diff.
 *
 * Also owns RestoreVersionButton: the confirm-then-restore action the history
 * list and the version view embed (with an undo once it ran).
 */

"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { useFileOpener } from "../../_shared/file-opener";
import { formatBytes } from "../../_shared/format-bytes";
import { readableFileName } from "../../_shared/readable-file-name";
import { AskedFields } from "../../preview/change-preview";
import { RevisionChanges } from "../../revert/widget/revision-changes";
import { scopedTranslation as widgetTranslation } from "../../widget/i18n";
import { scopedTranslation } from "../i18n";
import { AskedVersion } from "./asked-version";
import restoreDefinitions from "./definition";

type RestoreState =
  | { kind: "idle" }
  | { kind: "done"; changed: boolean; undoId: string | null }
  | { kind: "undone" }
  | { kind: "error"; message: string };

/**
 * Restore one stored version after a confirmation. On success it shows what
 * happened and offers an undo (restoring the content from right before the
 * restore, which was itself stored as a version).
 */
export function RestoreVersionButton({
  revisionId,
  path,
  date,
  beforeChange,
  label,
  name: title,
  disabled = false,
}: {
  revisionId: string;
  path: string;
  /** Localized time of the change, for the question before a file is replaced.
   * A deleted file replaces nothing: leave it out, and it comes back at once. */
  date?: string;
  beforeChange: boolean;
  label: string;
  /** The name of the file, where the list knows more than the path. */
  name?: string;
  disabled?: boolean;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tw } = widgetTranslation.scopedT(locale);
  const restore = useApiMutation(
    restoreDefinitions.POST,
    logger,
    user,
    restoreDefinitions.POST.options?.mutationOptions ?? {},
  );
  const opener = useFileOpener();
  const name = title ?? opener?.nameOf(path) ?? readableFileName(path, locale);
  const connected = useIsOnline();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<RestoreState>({ kind: "idle" });

  if (user.isPublic) {
    return null;
  }

  const run = async (
    id: string,
    before: boolean,
    isUndo: boolean,
  ): Promise<void> => {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      const result = await restore.mutateAsync({
        requestData: { revisionId: id, beforeChange: before },
      });
      if (!result.success) {
        setState({ kind: "error", message: result.message });
      } else if (isUndo) {
        setState({ kind: "undone" });
      } else {
        setState({
          kind: "done",
          changed: result.data.changed,
          undoId: result.data.newRevisionId,
        });
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Div className="flex flex-col gap-1.5">
      {state.kind === "done" ? (
        <Div className="flex flex-wrap items-center gap-2 rounded-md border border-green-500/30 bg-green-500/5 px-2 py-1">
          <Check className="h-3.5 w-3.5 shrink-0 text-green-600 dark:text-green-400" />
          <Span className="flex-1 text-xs">
            {state.changed ? t("widget.restored") : t("widget.alreadyCurrent")}
          </Span>
          {state.undoId ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={pending || !connected}
              title={connected ? undefined : tw("needsConnection")}
              onClick={() => {
                if (state.undoId) {
                  void run(state.undoId, true, true);
                }
              }}
            >
              {t("widget.undo")}
            </Button>
          ) : null}
        </Div>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={pending || disabled || !connected}
          title={connected ? undefined : tw("needsConnection")}
          aria-label={pending ? undefined : `${label}: ${name}`}
          onClick={() =>
            date
              ? setConfirmOpen(true)
              : void run(revisionId, beforeChange, false)
          }
          className="h-auto min-h-8 gap-1.5 self-start whitespace-normal text-left"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {pending ? t("widget.restoring") : label}
        </Button>
      )}

      {state.kind === "undone" ? (
        <Span className="text-xs text-muted-foreground">
          {t("widget.undone")}
        </Span>
      ) : null}
      {state.kind === "error" ? (
        <Span className="text-xs text-destructive">{state.message}</Span>
      ) : null}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {beforeChange
                ? t("widget.confirmBeforeTitle")
                : t("widget.confirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {beforeChange
                ? t("widget.confirmBeforeDescription", {
                    path: name,
                    date: date ?? "",
                  })
                : t("widget.confirmDescription", {
                    path: name,
                    date: date ?? "",
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("widget.confirmCancel")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={!connected}
              onClick={() => {
                setConfirmOpen(false);
                void run(revisionId, beforeChange, false);
              }}
            >
              {t("widget.confirmProceed")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Div>
  );
}

interface CustomWidgetProps {
  field: (typeof restoreDefinitions.POST)["fields"];
}

export function CortexRestoreWidget({ field }: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof restoreDefinitions.POST>();
  const children = field.children;
  const form = useWidgetForm<typeof restoreDefinitions.POST>();
  const t = useWidgetTranslation<typeof restoreDefinitions.POST>();
  const locale = useWidgetLocale();
  const isDisabled = useWidgetDisabled();

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav
        path={value?.responsePath}
        actions={value ? ["read", "history"] : []}
        actionData={
          value
            ? {
                read: { path: value.responsePath },
                history: { path: value.responsePath },
              }
            : {}
        }
      />

      {!isDisabled && (
        <Div className="mx-4 flex flex-col gap-3 rounded-lg border bg-card p-4">
          <AskedFields
            change={
              <AskedVersion
                revisionId={form?.watch("revisionId")}
                beforeChange={form?.watch("beforeChange")}
              />
            }
          >
            <TextFieldWidget
              fieldName="revisionId"
              field={children.revisionId}
            />
            <BooleanFieldWidget
              fieldName="beforeChange"
              field={children.beforeChange}
            />
            <FormAlertWidget field={{}} />
            <Div className="flex gap-2">
              <SubmitButtonWidget<typeof restoreDefinitions.POST>
                field={{
                  text: "restore.submitButton.label",
                  loadingText: "restore.submitButton.loadingText",
                  icon: "rotate-ccw",
                  variant: "primary",
                }}
              />
            </Div>
          </AskedFields>
        </Div>
      )}

      {value && (
        <Div className="flex flex-col gap-3 px-4 pb-4">
          <Div className="flex items-center gap-3 rounded-lg border border-green-500/20 bg-green-500/5 p-3">
            <Check className="h-4 w-4 shrink-0 text-green-500" />
            <Span className="min-w-0 flex-1 truncate font-mono text-sm font-medium">
              {value.responsePath}
            </Span>
            <Badge variant={value.changed ? "default" : "outline"}>
              {value.changed
                ? t("response.changed.text")
                : t("widget.alreadyCurrent")}
            </Badge>
            <Badge variant="outline">{formatBytes(value.size)}</Badge>
          </Div>
          <RevisionChanges
            path={value.responsePath}
            diff={value.diff}
            revisionId={null}
          />
          {value.newRevisionId ? (
            <RestoreVersionButton
              revisionId={value.newRevisionId}
              path={value.responsePath}
              date={new Date(value.updatedAt).toLocaleString(
                stableIntlLocale(locale),
              )}
              beforeChange
              label={t("widget.undo")}
            />
          ) : null}
        </Div>
      )}
    </Div>
  );
}
