"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  ResultBanner,
  type ResultBannerVariant,
} from "next-vibe/ui/components/result-banner";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import type { JSX, ReactNode } from "react";

import { HrBackButton } from "./widget-parts";

/**
 * Page for one HR action: what happens, an optional form, the action button,
 * then the result with a way back to the record.
 */
export function HrActionPage({
  title,
  description,
  consequence,
  tone = "info",
  submit,
  otherAnswer,
  done,
  doneTitle,
  doneMessage,
  doneAction,
  doneSecondaryAction,
  stickyPrimaryAction,
  children,
}: {
  title: string;
  description?: string;
  consequence?: string;
  tone?: ResultBannerVariant;
  submit: ReactNode;
  /** The other way to decide, beside the button that does it. */
  otherAnswer?: { label: string; onClick: () => void };
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  doneAction?: { label: string; onClick: () => void };
  doneSecondaryAction?: { label: string; onClick: () => void };
  stickyPrimaryAction?: boolean;
  children?: ReactNode;
}): JSX.Element {
  return (
    <AdminForm
      title={title}
      description={description}
      backButton={<HrBackButton />}
      stickyPrimaryAction={!done && stickyPrimaryAction}
      secondaryActions={
        done && doneSecondaryAction ? (
          <Button
            type="button"
            variant="outline"
            onClick={doneSecondaryAction.onClick}
          >
            {doneSecondaryAction.label}
          </Button>
        ) : !done && otherAnswer ? (
          <Button type="button" variant="outline" onClick={otherAnswer.onClick}>
            {otherAnswer.label}
          </Button>
        ) : undefined
      }
      primaryAction={
        done ? (
          doneAction ? (
            <Button type="button" onClick={doneAction.onClick}>
              {doneAction.label}
            </Button>
          ) : undefined
        ) : (
          submit
        )
      }
    >
      {done ? null : children}
      {done ? (
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={doneMessage}
        />
      ) : consequence ? (
        <ResultBanner variant={tone} title={title} message={consequence} />
      ) : null}
    </AdminForm>
  );
}
