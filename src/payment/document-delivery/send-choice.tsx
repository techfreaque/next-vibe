"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetIsSubmitting,
  useWidgetOnSubmit,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

/**
 * "Send it" and "do not send it" as two buttons that never change meaning.
 * One button whose label followed the address sent mail to customers when the
 * saved address arrived right before the click on "without email".
 */
export function SendChoice({
  recipient,
  loading,
  sendLabel,
  skipLabel,
  onSkip,
}: {
  recipient: string | undefined;
  /** The saved address is still on its way. */
  loading: boolean;
  sendLabel: string;
  skipLabel: string;
  /** Clears the address before the form is submitted without one. */
  onSkip: () => void;
}): JSX.Element {
  const submitting = useWidgetIsSubmitting();
  const submit = useWidgetOnSubmit();
  return (
    <>
      <Button
        type="button"
        disabled={submitting || loading || !recipient?.trim()}
        onClick={() => submit?.()}
      >
        {sendLabel}
      </Button>
      <Button
        type="button"
        variant="outline"
        className="h-auto min-h-10 whitespace-normal"
        disabled={submitting}
        onClick={() => {
          onSkip();
          submit?.();
        }}
      >
        {skipLabel}
      </Button>
    </>
  );
}
