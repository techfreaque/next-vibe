"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Info } from "next-vibe/ui/components/icons/Info";
import { RotateCcw } from "next-vibe/ui/components/icons/RotateCcw";
import {
  Slider,
  SliderRange,
  SliderThumb,
  SliderTrack,
} from "next-vibe/ui/components/slider";
import { Span } from "next-vibe/ui/components/span";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "next-vibe/ui/components/tooltip";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import type { JSX, ReactNode } from "react";

import { scopedTranslation } from "./i18n";

export interface TokenSliderProps {
  icon: ReactNode;
  title: string;
  /** Sub-label under the title (e.g. "Override for this slot"). */
  label?: ReactNode;
  info: { title: string; lines: string[] };
  description: ReactNode;
  /** What is in effect now, already held to `max`. */
  value: number;
  min: number;
  max: number;
  maxLabel: string;
  step: number;
  isDefault: boolean;
  /** Value the reset goes back to, as the button shows it. */
  resetValue: number;
  format: (tokens: number) => string;
  /** null = back to the default. */
  onChange: (value: number | null) => void;
  /** Part of another block: no frame of its own, lighter heading. */
  embedded?: boolean;
  disabled?: boolean;
  className?: string;
  /** Between the scale and the reset button. */
  children?: ReactNode;
  locale: CountryLanguage;
}

/** A token budget as a slider: conversation length, memory per answer. */
export function TokenSlider({
  icon,
  title,
  label,
  info,
  description,
  value,
  min,
  max,
  maxLabel,
  step,
  isDefault,
  resetValue,
  format,
  onChange,
  embedded = false,
  disabled = false,
  className,
  children,
  locale,
}: TokenSliderProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div
      className={cn(
        "p-4 flex flex-col gap-3",
        embedded ? "border-t" : "rounded-xl border bg-card",
        className,
      )}
    >
      <Div className="flex items-start justify-between gap-2">
        <Div className={cn("flex items-center", embedded ? "gap-3" : "gap-2")}>
          {icon}
          <Div className="flex flex-col">
            <Span
              className={cn(
                "text-sm",
                embedded ? "font-normal" : "font-semibold",
              )}
            >
              {title}
            </Span>
            {label !== undefined && label !== null && label !== "" && (
              <Span className="text-xs text-muted-foreground">{label}</Span>
            )}
          </Div>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground"
                >
                  <Info className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-[280px] text-sm" side="top">
                <Div className="flex flex-col gap-1.5">
                  <Span className="font-medium">{info.title}</Span>
                  {info.lines.map((line) => (
                    <Span key={line} className="text-muted-foreground">
                      {line}
                    </Span>
                  ))}
                </Div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </Div>

        {isDefault && (
          <Badge
            variant="secondary"
            className="text-xs shrink-0 bg-muted text-muted-foreground"
          >
            {t("post.conversationLength.default")}
          </Badge>
        )}
      </Div>

      <Div className="text-xs text-muted-foreground leading-relaxed">
        {description}
      </Div>

      <Div className={cn("space-y-3 pt-1", disabled && "opacity-50")}>
        <Slider
          value={[value]}
          onValueChange={([next]) => {
            if (next !== undefined) {
              onChange(next);
            }
          }}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
        >
          <SliderTrack>
            <SliderRange />
          </SliderTrack>
          <SliderThumb />
        </Slider>

        {/* Value readout + scale */}
        <Div className="flex items-center justify-between text-xs text-muted-foreground">
          <Span>{format(min)}</Span>
          <Div className="flex flex-col items-center gap-0.5">
            <Span
              className={cn(
                "text-base font-bold tabular-nums",
                isDefault ? "text-muted-foreground" : "text-foreground",
              )}
            >
              {format(value)}
            </Span>
            <Span className="text-[10px]">
              {t("post.conversationLength.tokens")}
            </Span>
          </Div>
          <Div className="flex flex-col items-end gap-0.5">
            <Span>{format(max)}</Span>
            <Span className="text-[10px]">{maxLabel}</Span>
          </Div>
        </Div>
      </Div>

      {children}

      {!isDefault && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(null)}
          className="self-start gap-1.5 h-7 text-xs text-muted-foreground hover:text-foreground px-2"
        >
          <RotateCcw className="h-3 w-3" />
          {t("post.conversationLength.resetToDefault").replace(
            "{value}",
            format(resetValue),
          )}
        </Button>
      )}
    </Div>
  );
}
