"use client";

import { Div } from "next-vibe/ui/components/div";
import { Iframe } from "next-vibe/ui/components/iframe";
import { Image } from "next-vibe/ui/components/image";
import type { JSX } from "react";

/** Display a PDF or photo at its original proportions. */
export function DocumentPreview({
  filename,
  url,
  mimeType,
  imageClassName = "relative min-h-80 w-full",
  pdfClassName = "rounded border",
}: {
  filename: string;
  url: string;
  mimeType: string;
  imageClassName?: string;
  pdfClassName?: string;
}): JSX.Element | null {
  if (mimeType === "application/pdf") {
    return (
      <Iframe
        width="100%"
        height="560"
        title={filename}
        src={url}
        sandbox={null}
        className={pdfClassName}
      />
    );
  }
  if (mimeType === "image/png" || mimeType === "image/jpeg") {
    return (
      <Div className={imageClassName}>
        <Image
          alt={filename}
          src={url}
          fill
          unoptimized
          className="object-contain"
        />
      </Div>
    );
  }
  return null;
}
