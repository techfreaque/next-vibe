"use client";

import { audioPlaybackHref } from "next-vibe/agent/chat/storage/audio-playback-url";
import type { JSX } from "react";

type AudioProps = React.AudioHTMLAttributes<HTMLAudioElement> & {
  track?: React.TrackHTMLAttributes<HTMLTrackElement>;
};

export function Audio({
  track,
  children,
  src,
  ...props
}: AudioProps): JSX.Element {
  return (
    <audio
      {...props}
      src={typeof src === "string" ? audioPlaybackHref(src) : src}
    >
      <track kind="captions" {...track} />
      {children}
    </audio>
  );
}
