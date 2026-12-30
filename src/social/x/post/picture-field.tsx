"use client";

import { fileToBase64 } from "next-vibe/agent/chat/incognito/file-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { type JSX, useId, useState } from "react";

import { X_IMAGE_BYTES, X_IMAGE_TYPES } from "../text";
import type definition from "./definition";

export function PictureField(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const submitting = Boolean(useWidgetIsSubmitting());
  const id = useId();
  const [unusable, setUnusable] = useState(false);
  const image = form.watch("image");

  const choose = async (file: File | undefined): Promise<void> => {
    const usable =
      file !== undefined &&
      file.size > 0 &&
      file.size <= X_IMAGE_BYTES &&
      Object.hasOwn(X_IMAGE_TYPES, file.type);
    setUnusable(file !== undefined && !usable);
    if (usable) {
      form.setValue(
        "image",
        `data:${file.type};base64,${await fileToBase64(file)}`,
        { shouldDirty: true },
      );
    }
  };

  return (
    <Div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{t("fields.image")}</Label>
      {image ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-fit"
          disabled={submitting}
          onClick={() => form.setValue("image", "", { shouldDirty: true })}
        >
          {t("fields.imageRemove")}
        </Button>
      ) : (
        <FileBox
          id={id}
          accept={Object.keys(X_IMAGE_TYPES).join(",")}
          aria-label={t("fields.image")}
          aria-describedby={`${id}-hint`}
          aria-invalid={unusable}
          disabled={submitting}
          empty
          onFiles={([file]) => void choose(file)}
        />
      )}
      <Span
        id={`${id}-hint`}
        role={unusable ? "alert" : undefined}
        className={
          unusable
            ? "text-sm text-destructive"
            : "text-xs text-muted-foreground"
        }
      >
        {t(unusable ? "post.imageUnusable" : "fields.imagePick")}
      </Span>
    </Div>
  );
}
