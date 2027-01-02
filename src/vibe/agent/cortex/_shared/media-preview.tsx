"use client";

import {
  StoredAudio,
  StoredFileLink,
  StoredVideo,
} from "next-vibe/agent/chat/storage/stored-media";
import { Div } from "next-vibe/ui/components/div";
import { Iframe } from "next-vibe/ui/components/iframe";
import { Image } from "next-vibe/ui/components/image";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import type { CortexReadResponseOutput } from "../read/definition";
import { cortexDownloadUrl } from "./document-download";

interface CortexMediaPreviewProps {
  media: NonNullable<CortexReadResponseOutput["mediaPreview"]>;
  name: string;
  path: string;
}

export function CortexMediaPreview({
  media,
  name,
  path,
}: CortexMediaPreviewProps): JSX.Element {
  const locale = useWidgetLocale();
  const [failed, setFailed] = useState(false);
  const onError = (): void => setFailed(true);
  const fileLink = (
    <StoredFileLink
      // Nothing to show: the click saves the file under its name in Cortex.
      // A saved note only describes its file, so that one links the file.
      href={
        media.kind === "file" && !/\.md$/i.test(path)
          ? cortexDownloadUrl("", locale, path)
          : media.url
      }
      target="_blank"
      rel="noopener noreferrer"
      className="self-start break-all text-sm underline"
    >
      {name}
    </StoredFileLink>
  );

  if (failed) {
    return fileLink;
  }
  // A browser without the codec gets the file link instead of a dead player,
  // which the error listener learns from these. A generated file stays ours.
  const codecFallback = path.startsWith("/gens/")
    ? {}
    : {
        "data-format-fallback": "true",
        "data-picked-file-size": media.size,
      };
  switch (media.kind) {
    case "image":
      return (
        <Image
          src={media.url}
          alt={name}
          width={960}
          height={720}
          unoptimized
          onError={onError}
          className="mx-auto h-auto max-h-[65dvh] w-auto max-w-full rounded-lg object-contain"
        />
      );
    case "file":
      return fileLink;
    case "audio":
      return (
        <StoredAudio
          src={media.url}
          aria-label={name}
          controls
          preload="metadata"
          {...codecFallback}
          onError={onError}
          className="w-full"
        />
      );
    case "video":
      return (
        <StoredVideo
          src={media.url}
          aria-label={name}
          controls
          playsInline
          preload="metadata"
          {...codecFallback}
          onError={onError}
          className="max-h-[65dvh] w-full rounded-lg bg-black object-contain"
        />
      );
    case "pdf":
      return (
        <Div className="flex flex-col gap-2">
          {/* Built-in PDF viewers need an unsandboxed frame. The authorized
              storage URL serves application/pdf with nosniff. */}
          <Iframe
            src={media.url}
            title={name}
            sandbox={null}
            className="h-[65dvh] min-h-64 w-full rounded-lg border"
          />
          {fileLink}
        </Div>
      );
  }
}
