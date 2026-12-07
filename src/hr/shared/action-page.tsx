"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  ResultBanner,
  type ResultBannerVariant,
} from "next-vibe/ui/components/result-banner";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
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
  done,
  doneTitle,
  doneMessage,
  doneAction,
  children,
}: {
  title: string;
  description?: string;
  consequence?: string;
  tone?: ResultBannerVariant;
  submit: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  doneAction?: { label: string; onClick: () => void };
  children?: ReactNode;
}): JSX.Element {
  return (
    <AdminForm
      title={title}
      description={description}
      backButton={<HrBackButton />}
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
      <FormAlertWidget field={{}} />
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
