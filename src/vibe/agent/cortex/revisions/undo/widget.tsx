/**
 * Cortex Undo Widget (all platforms)
 * What is back as it was, what stayed and why, and the way back.
 *
 * Also owns UndoChangeButton, which the list of changes embeds.
 */

"use client";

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
import { Check } from "next-vibe/ui/components/icons/Check";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useIsOnline } from "next-vibe/unified-ui/hooks/online-manager";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { CortexNav } from "../../_shared/cortex-nav";
import { AskedFields } from "../../preview/change-preview";
import { scopedTranslation as widgetTranslation } from "../../widget/i18n";
import { AskedUndo } from "../changes/changed-files";
import { scopedTranslation } from "../i18n";
import undoDefinitions, { type CortexUndoResponseOutput } from "./definition";

function UndoResult({
  result,
}: {
  result: CortexUndoResponseOutput;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <Div className="flex flex-col gap-2">
      <Div className="flex flex-col gap-1 rounded-md border border-green-500/30 bg-green-500/5 px-3 py-2">
        <Div className="flex items-center gap-2">
          <Check className="h-3.5 w-3.5 shrink-0 text-green-600 dark:text-green-400" />
          <Span className="text-xs font-medium">
            {result.undone.length > 0
              ? t("widget.undoneFiles")
              : t("widget.nothingToUndo")}
          </Span>
        </Div>
        {result.undone.map((path) => (
          <Span key={path} className="break-all font-mono text-xs">
            {path}
          </Span>
        ))}
      </Div>
      {result.left.length > 0 ? (
        <Div className="flex flex-col gap-1 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2">
          <Span className="text-xs font-medium">{t("widget.leftFiles")}</Span>
          {result.left.map(({ path, reason }) => (
            <Div key={path} className="flex flex-col">
              <Span className="break-all font-mono text-xs">{path}</Span>
              <Span className="text-xs text-muted-foreground">{reason}</Span>
            </Div>
          ))}
        </Div>
      ) : null}
      {result.undoId ? (
        <UndoChangeButton
          changeId={result.undoId}
          label={t("widget.undoUndo")}
        />
      ) : null}
    </Div>
  );
}

/** Take back everything one request changed, after a confirmation. */
export function UndoChangeButton({
  changeId,
  label,
  about,
  prominent = false,
}: {
  changeId: string;
  label: string;
  /** Takes back much at once: a button of its own, not a word in a line. */
  prominent?: boolean;
  /** The files it takes back, by name: said in the question before it. */
  about?: string;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const user = useWidgetUser();
  const undo = useApiMutation(
    undoDefinitions.POST,
    useWidgetLogger(),
    user,
    undoDefinitions.POST.options?.mutationOptions ?? {},
  );
  const connected = useIsOnline();
  const { t: tw } = widgetTranslation.scopedT(useWidgetLocale());
  const [asking, setAsking] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<CortexUndoResponseOutput | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (user.isPublic) {
    return null;
  }
  if (result) {
    return <UndoResult result={result} />;
  }

  const run = async (): Promise<void> => {
    setPending(true);
    setProblem(null);
    try {
      const answer = await undo.mutateAsync({ requestData: { changeId } });
      if (answer.success) {
        setResult(answer.data);
      } else {
        setProblem(answer.message);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <Div className={cn("flex flex-col gap-1.5", !prominent && "-ml-2")}>
      <Button
        type="button"
        variant={prominent ? "outline" : "ghost"}
        size="xs"
        disabled={pending || !connected}
        title={connected ? undefined : tw("needsConnection")}
        aria-label={about && !pending ? `${label}: ${about}` : undefined}
        onClick={() => setAsking(true)}
        className={cn(
          "h-auto max-w-full gap-1.5 self-start whitespace-normal px-2 py-1.5 text-left",
          prominent ? "min-h-9 px-3" : "text-muted-foreground",
        )}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        {pending ? t("undo.submitButton.loadingText") : label}
      </Button>
      {problem ? (
        <Span className="pl-2 text-xs text-destructive">{problem}</Span>
      ) : null}
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("widget.confirmUndoTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("widget.confirmUndoDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {about ? (
            <Span className="text-sm font-medium [overflow-wrap:anywhere]">
              {about}
            </Span>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>{t("widget.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={!connected}
              onClick={() => {
                setAsking(false);
                void run();
              }}
            >
              {t("undo.submitButton.label")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Div>
  );
}

interface CustomWidgetProps {
  field: (typeof undoDefinitions.POST)["fields"];
}

export function CortexUndoWidget({ field }: CustomWidgetProps): JSX.Element {
  const value = useWidgetValue<typeof undoDefinitions.POST>();
  const isDisabled = useWidgetDisabled();
  const form = useWidgetForm<typeof undoDefinitions.POST>();
  return (
    <Div className="flex flex-col gap-4">
      <CortexNav actions={[]} actionData={{}} />
      <Div className="flex flex-col gap-3 px-4 pb-4">
        {!isDisabled && !value ? (
          <AskedFields
            change={<AskedUndo changeId={form?.watch("changeId")} />}
          >
            <Div className="flex flex-col gap-3 rounded-lg border bg-card p-4">
              <TextFieldWidget
                fieldName="changeId"
                field={field.children.changeId}
              />
              <SubmitButtonWidget<typeof undoDefinitions.POST>
                field={{
                  text: "undo.submitButton.label",
                  loadingText: "undo.submitButton.loadingText",
                  icon: "rotate-ccw",
                  variant: "primary",
                }}
              />
            </Div>
          </AskedFields>
        ) : null}
        <FormAlertWidget field={{}} />
        {value ? <UndoResult result={value} /> : null}
      </Div>
    </Div>
  );
}
