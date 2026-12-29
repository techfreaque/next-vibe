"use client";

import type { ModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import type { ContentLevelValue } from "next-vibe/agent/skills/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";

import { tierName, tierTone } from "./model-format";

export function TierBadge({
  content,
  locale,
  className,
}: {
  content: typeof ContentLevelValue;
  locale: CountryLanguage;
  className?: string;
}): JSX.Element {
  return (
    <Span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        tierTone(content),
        className,
      )}
    >
      {tierName(content, locale)}
    </Span>
  );
}

export function ModelIcon({
  facts,
  size = "md",
}: {
  facts: Pick<ModelFacts, "icon">;
  size?: "sm" | "md" | "lg";
}): JSX.Element {
  return (
    <Div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground",
        size === "sm" && "h-9 w-9",
        size === "md" && "h-11 w-11",
        size === "lg" && "h-14 w-14",
      )}
    >
      <Icon
        icon={facts.icon}
        className={cn(
          size === "sm" && "h-4 w-4",
          size === "md" && "h-5 w-5",
          size === "lg" && "h-7 w-7",
        )}
      />
    </Div>
  );
}
