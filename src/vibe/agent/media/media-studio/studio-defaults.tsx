"use client";

import type {
  StudioDefaultKind,
  StudioDefaults,
} from "next-vibe/agent/media/media-studio/defaults/apply";
import type { StudioDefaultsSaveRequestOutput } from "next-vibe/agent/media/media-studio/defaults/definition";
import { useStudioDefaultsSave } from "next-vibe/agent/media/media-studio/defaults/hooks";
import { scopedTranslation } from "next-vibe/agent/media/media-studio/i18n";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Loader2 } from "next-vibe/ui/components/icons/Loader2";
import { Pin } from "next-vibe/ui/components/icons/Pin";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

type SaveRequest = StudioDefaultsSaveRequestOutput;

/** "auto" and unset both mean: no ratio. */
function ratio(value: string | undefined): string | undefined {
  return value === "auto" ? undefined : value;
}

/** Same fields set to the same values ("auto" and unset count as one). */
function sameDefaults(
  current: SaveRequest,
  saved: StudioDefaults,
  kind: StudioDefaultKind,
): boolean {
  if (kind === "image") {
    const image = saved.image;
    return (
      current.model === image.model &&
      ratio(current.aspectRatio) === ratio(image.aspectRatio) &&
      current.size === image.size &&
      current.quality === image.quality
    );
  }
  const video = saved.video;
  return (
    current.model === video.model &&
    ratio(current.aspectRatio) === ratio(video.aspectRatio) &&
    current.duration === video.duration &&
    current.resolution === video.resolution
  );
}

function hasSaved(saved: StudioDefaults, kind: StudioDefaultKind): boolean {
  return Object.values(saved[kind]).some((value) => value !== undefined);
}

/**
 * "Save as default" under the format selects: the Studio then opens with this
 * model and format, and tool calls that leave a field out use it too.
 * Accounts only; guests have nothing to save to.
 */
export function StudioDefaultsControl({
  kind,
  current,
  saved,
  onSaved,
}: {
  kind: StudioDefaultKind;
  current: SaveRequest;
  saved: StudioDefaults;
  onSaved: (defaults: StudioDefaults) => void;
}): JSX.Element | null {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const submitting = useWidgetIsSubmitting();
  const { t } = scopedTranslation.scopedT(locale);
  const { save, isSaving } = useStudioDefaultsSave(user, logger);
  const [error, setError] = useState<string | null>(null);
  if (user.isPublic) {
    return null;
  }
  const run = (data: SaveRequest): void => {
    setError(null);
    void (async (): Promise<void> => {
      const result = await save(data);
      if (result.success) {
        onSaved(result.data);
      } else {
        setError(result.message);
      }
    })();
  };
  const isDefault = sameDefaults(current, saved, kind);
  return (
    <Div className="-mt-2 flex flex-col items-end gap-1">
      <Div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        {isDefault ? (
          <Span
            data-testid="studio-default-saved"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Check className="size-3.5 text-emerald-500" />
            {t("defaults.isDefault")}
          </Span>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-testid="studio-default-save"
            disabled={isSaving || !!submitting}
            onClick={() => run(current)}
            className="h-8 gap-1.5 px-2 text-xs"
          >
            {isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Pin className="size-3.5" />
            )}
            {t("defaults.save")}
          </Button>
        )}
        {hasSaved(saved, kind) && (
          <Button
            type="button"
            variant="link"
            size="sm"
            data-testid="studio-default-reset"
            disabled={isSaving || !!submitting}
            onClick={() => run({ kind })}
            className="h-8 px-0 text-xs text-muted-foreground"
          >
            {t("defaults.reset")}
          </Button>
        )}
      </Div>
      {error ? (
        <Span role="alert" className="text-xs text-destructive">
          {error}
        </Span>
      ) : null}
    </Div>
  );
}
