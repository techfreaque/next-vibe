"use client";

/** One way to pay: a full-width row in the list of a payment dialog. */

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import type { IconComponent } from "next-vibe/ui/lib/helper";
import type { JSX, ReactNode } from "react";

export function PaymentMethodRow({
  icon: Icon,
  title,
  description,
  disabled = false,
  expanded,
  onSelect,
  "data-testid": testId,
}: {
  icon: IconComponent;
  title: string;
  description: ReactNode;
  disabled?: boolean;
  /** Set where the row opens a step below itself. */
  expanded?: boolean;
  onSelect: () => void;
  "data-testid"?: string;
}): JSX.Element {
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      data-testid={testId}
      aria-expanded={expanded}
      disabled={disabled}
      onClick={onSelect}
      className="h-auto min-h-14 w-full justify-start gap-4 whitespace-normal rounded-none px-4 py-3 text-left font-normal disabled:opacity-100"
    >
      <Icon className="h-5 w-5 shrink-0" />
      <Div className="flex min-w-0 flex-col gap-0.5">
        <Div
          className={
            disabled
              ? "text-base font-medium text-muted-foreground"
              : "text-base font-medium"
          }
        >
          {title}
        </Div>
        {description && (
          <Div className="text-[15px] leading-snug text-muted-foreground">
            {description}
          </Div>
        )}
      </Div>
    </Button>
  );
}
