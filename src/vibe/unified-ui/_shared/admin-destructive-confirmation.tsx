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
import type { JSX, ReactNode } from "react";

import type { CountryLanguage } from "../../core/i18n/core/config";
import { scopedTranslation } from "../hooks/i18n";

/** Reusable dialog for a destructive action owned by a form or record widget. */
export function AdminDestructiveConfirmation({
  locale,
  open,
  onOpenChange,
  title,
  description,
  actionLabel,
  onConfirm,
  onCloseAutoFocus,
  trigger,
}: {
  locale: CountryLanguage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel: string;
  onConfirm: () => void;
  onCloseAutoFocus?: (event: Event) => void;
  trigger?: ReactNode;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger && <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>}
      <AlertDialogContent
        className="w-[calc(100%-2rem)] rounded-lg"
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:space-x-0">
          <AlertDialogCancel className="mt-0 min-h-11">
            {t("widgets.endpointRenderer.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            className="min-h-11 bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
