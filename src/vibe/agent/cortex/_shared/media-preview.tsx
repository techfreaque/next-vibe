"use client";

import { Audio } from "next-vibe/ui/components/audio";
import { Div } from "next-vibe/ui/components/div";
import { Iframe } from "next-vibe/ui/components/iframe";
import { Image } from "next-vibe/ui/components/image";
import { ExternalLink } from "next-vibe/ui/components/link";
import { Video } from "next-vibe/ui/components/video";
import { type JSX, useState } from "react";

import type { CortexReadResponseOutput } from "../read/definition";

interface CortexMediaPreviewProps {
  media: NonNullable<CortexReadResponseOutput["mediaPreview"]>;
  path: string;
}

export function CortexMediaPreview({
  media,
  path,
}: CortexMediaPreviewProps): JSX.Element {
  const [failed, setFailed] = useState(false);
  const name = path.split("/").at(-1) || path;
  const onError = (): void => setFailed(true);
  const fileLink = (
    <ExternalLink
      href={media.url}
      target="_blank"
      rel="noopener noreferrer"
      className="self-start break-all text-sm underline"
    >
      {name}
    </ExternalLink>
  );

  if (failed) {
    return fileLink;
  }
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
    case "audio":
      return (
        <Audio
          src={media.url}
          aria-label={name}
          controls
          preload="metadata"
          onError={onError}
          className="w-full"
        />
      );
    case "video":
      return (
        <Video
          src={media.url}
          aria-label={name}
          controls
          playsInline
          preload="metadata"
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
