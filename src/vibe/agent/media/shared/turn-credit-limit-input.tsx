"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { type JSX, useState } from "react";

import {
  monthlyCreditLimitSchema,
  turnCreditLimitSchema,
} from "../../chat/settings/constants";
import { scopedTranslation } from "../../chat/settings/i18n";

/** Shared credit-limit control. "No limit" saves 0. */
export function TurnCreditLimitInput({
  locale,
  name = "turnCreditLimit",
  value,
  onSave,
  disabled,
  compact,
}: {
  locale: CountryLanguage;
  name?: "turnCreditLimit" | "monthlyCreditLimit";
  value: number;
  onSave: (creditLimit: number) => void;
  disabled?: boolean;
  /** Smaller input for dense rows (profile page). */
  compact?: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [draft, setDraft] = useState<string | null>(null);
  const schema =
    name === "monthlyCreditLimit"
      ? monthlyCreditLimitSchema
      : turnCreditLimitSchema;
  const parsed = schema.safeParse(Number(draft ?? value.toString()));
  const save = (next: number): void => {
    setDraft(null);
    onSave(next);
  };

  return (
    <Div className="flex items-center gap-2">
      <Input
        type="text"
        name={name}
        keyboardType="numeric"
        value={draft ?? value.toString()}
        aria-label={t(`post.${name}.label`)}
        aria-invalid={!parsed.success}
        className={cn("w-20", compact && "h-8 text-sm")}
        onChangeText={setDraft}
      />
      <Button
        type="button"
        size="sm"
        disabled={disabled || !parsed.success || parsed.data === value}
        onClick={(): void => {
          if (parsed.success) {
            save(parsed.data);
          }
        }}
      >
        {t("post.turnCreditLimit.save")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={disabled || value === 0}
        onClick={(): void => save(0)}
      >
        {t("post.turnCreditLimit.noLimit")}
      </Button>
    </Div>
  );
}
