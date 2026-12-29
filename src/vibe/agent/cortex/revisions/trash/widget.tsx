/**
 * Cortex Trash Widget (all platforms)
 * Deleted files: put one back, delete one for good, or empty the trash.
 */

"use client";

import { formatRelativeDate } from "next-vibe/core/i18n/core/language-utils";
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
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponse,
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

import { CortexNav, parentDir } from "../../_shared/cortex-nav";
import { formatBytes } from "../../_shared/format-bytes";
import { readableFileName } from "../../_shared/readable-file-name";
import { cortexFolderName } from "../../_shared/roots";
import { scopedTranslation as widgetTranslation } from "../../widget/i18n";
import { CortexRevisionSource } from "../enum";
import { scopedTranslation } from "../i18n";
import { LoadFailed } from "../load-failed";
import { RestoreVersionButton } from "../restore/widget";
import definitions from "./definition";

/** Delete one file, or without `file` everything in the trash, for good. */
function DeleteForGoodButton({
  file,
}: {
  file?: { revisionId: string; path: string; title?: string };
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: tw } = widgetTranslation.scopedT(locale);
  const user = useWidgetUser();
  const erase = useApiMutation(
    definitions.DELETE,
    useWidgetLogger(),
    user,
    definitions.DELETE.options?.mutationOptions ?? {},
  );
  const name = file && (file.title ?? readableFileName(file.path, locale));
  const label = file ? t("widget.deleteForGood") : t("widget.emptyTrash");
  const connected = useIsOnline();
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (user.isPublic) {
    return null;
  }

  const run = async (): Promise<void> => {
    setPending(true);
    setProblem(null);
    try {
      const answer = await erase.mutateAsync({
        requestData: file
          ? { revisionId: file.revisionId }
          : { everything: true },
      });
      if (!answer.success) {
        setProblem(answer.message);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        disabled={pending || !connected}
        title={connected ? undefined : tw("needsConnection")}
        aria-label={name ? `${label}: ${name}` : undefined}
        onClick={() => setAsking(true)}
        className="gap-1.5 text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="h-3.5 w-3.5" />
        {label}
      </Button>
      {problem ? (
        <Span className="text-xs text-destructive">{problem}</Span>
      ) : null}
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {file
                ? t("widget.confirmEraseTitle")
                : t("widget.confirmEmptyTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {name
                ? t("widget.confirmEraseDescription", { path: name })
                : t("widget.confirmEmptyDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("widget.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={!connected}
              onClick={() => {
                setAsking(false);
                void run();
              }}
            >
              {t("widget.deleteForGood")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function CortexTrashWidget(): JSX.Element {
  const value = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const failed = useWidgetResponse()?.success === false;

  return (
    <Div className="flex flex-col gap-4">
      <CortexNav actions={[]} actionData={{}} />
      <Div className="flex flex-col px-4 pb-4">
        {failed ? (
          <LoadFailed endpoint={definitions.GET} name={t("trash.title")} />
        ) : null}
        {!value && !failed ? (
          <Div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <Span className="text-sm">{t("trash.status.loading")}</Span>
          </Div>
        ) : null}
        {value?.total === 0 ? (
          <EmptyBlock
            icon={<Trash2 className="h-8 w-8" />}
            title={t("widget.trashEmptyTitle")}
            message={t("widget.trashEmptyMessage")}
          />
        ) : null}
        {value && value.total > 0 ? (
          <Div className="flex items-center justify-between gap-3 border-b border-border/60 pb-2">
            <Span className="text-xs text-muted-foreground">
              {t("response.deletedTotal.text")}: {value.total}
            </Span>
            <DeleteForGoodButton />
          </Div>
        ) : null}
        {value?.files.map((file) => (
          <ListItem
            key={file.revisionId}
            title={file.title ?? readableFileName(file.path, locale)}
            subtitle={[
              cortexFolderName(parentDir(file.path), locale),
              formatRelativeDate(file.deletedAt, locale),
              formatBytes(file.size),
              ...(file.source && file.source !== CortexRevisionSource.USER
                ? [t(file.source)]
                : []),
            ].join(" · ")}
            className="rounded-none border-0 border-b border-border/60 px-0 py-2.5"
            actions={
              <>
                <RestoreVersionButton
                  revisionId={file.revisionId}
                  path={file.path}
                  beforeChange
                  label={t("widget.restore")}
                  name={file.title}
                />
                <DeleteForGoodButton file={file} />
              </>
            }
          />
        ))}
      </Div>
    </Div>
  );
}

export function CortexTrashDeleteWidget({
  field,
}: {
  field: (typeof definitions.DELETE)["fields"];
}): JSX.Element {
  const value = useWidgetValue<typeof definitions.DELETE>();
  const t = useWidgetTranslation<typeof definitions.DELETE>();
  const isDisabled = useWidgetDisabled();
  return (
    <Div className="flex flex-col gap-3 p-4">
      {!isDisabled && !value ? (
        <>
          <TextFieldWidget
            fieldName="revisionId"
            field={field.children.revisionId}
          />
          <BooleanFieldWidget
            fieldName="everything"
            field={field.children.everything}
          />
          <SubmitButtonWidget<typeof definitions.DELETE>
            field={{
              text: "trashDelete.submitButton.label",
              loadingText: "trashDelete.submitButton.loadingText",
              icon: "trash",
              variant: "destructive",
            }}
          />
        </>
      ) : null}
      <FormAlertWidget field={{}} />
      {value ? (
        <Span className="text-sm">
          {t("response.erased.text")}: {value.erased}
        </Span>
      ) : null}
    </Div>
  );
}
