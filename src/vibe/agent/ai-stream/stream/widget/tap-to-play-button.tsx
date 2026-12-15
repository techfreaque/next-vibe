"use client";

import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { Volume2 } from "next-vibe/ui/components/icons/Volume2";
import { Span } from "next-vibe/ui/components/span";
import type { JSX } from "react";

import { useAutoplayBlockStore } from "../hooks/audio-autoplay-block";
import { getAudioQueue } from "../hooks/audio-queue";

/**
 * Shown while the browser refuses to start the spoken answer (autoplay policy:
 * the tap that unlocked audio expired before the answer streamed in). The tap
 * starts the waiting chunk inside its own gesture; the rest of the queue plays
 * on from there.
 */
export function TapToPlayButton({
  label,
  logger,
}: {
  label: string;
  logger: EndpointLogger;
}): JSX.Element | null {
  const blocked = useAutoplayBlockStore((s) => s.blockedChunkIndex !== null);
  if (!blocked) {
    return null;
  }
  return (
    <Button
      type="button"
      size="sm"
      variant="default"
      className="h-8 gap-1.5 @sm:h-9"
      onClick={(): void => {
        // play() has to run inside this click: no await before it.
        getAudioQueue(logger).resumeBlockedPlayback();
      }}
    >
      <Volume2 className="h-4 w-4" />
      <Span>{label}</Span>
    </Button>
  );
}
