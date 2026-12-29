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
  AlertDialogTrigger,
} from "next-vibe/ui/components/alert-dialog";
import { Button, buttonVariants } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetDisabled,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { scopedTranslation } from "./i18n";

export function MediaDeleteConfirmation({
  onConfirm,
  disabled,
  compact,
}: {
  onConfirm: () => void;
  disabled?: boolean;
  compact?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant={compact ? "ghost" : "destructive"}
          size={compact ? "sm" : "default"}
          className={cn(
            "min-h-11 gap-1.5",
            compact && "px-2 text-muted-foreground hover:text-destructive",
          )}
          disabled={disabled}
        >
          <Trash2 className="size-4" aria-hidden />
          {t("delete.action")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("delete.confirmTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("delete.confirmDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">
            {t("delete.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn(
              buttonVariants({ variant: "destructive" }),
              "min-h-11",
            )}
            onClick={onConfirm}
          >
            {t("delete.action")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function MediaDeleteWidget({
  field,
}: {
  field: (typeof definition.DELETE)["fields"];
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const value = useWidgetValue<typeof definition.DELETE>();
  const onSubmit = useWidgetOnSubmit();
  const disabled = useWidgetDisabled();
  const submitting = useWidgetIsSubmitting();
  const responseOnly = useWidgetResponseOnly();
  if (responseOnly || disabled || !onSubmit) {
    return value ? <P>{t("delete.deleted")}</P> : null;
  }
  return (
    <Div className="flex flex-col gap-3">
      <TextFieldWidget fieldName="id" field={field.children.id} />
      <SelectFieldWidget fieldName="source" field={field.children.source} />
      <FormAlertWidget field={{}} />
      <MediaDeleteConfirmation onConfirm={onSubmit} disabled={submitting} />
    </Div>
  );
}
