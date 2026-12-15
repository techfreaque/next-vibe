"use client";

import { createContext, useContext } from "react";

/**
 * Display name of the clip a "Save frame" dialog was opened from (the title
 * the caller already shows on the video). Absent when the tool opens without
 * a video context; the widget then falls back to the clip's file name.
 */
const VideoFrameSourceNameContext = createContext<string | undefined>(
  undefined,
);

export const VideoFrameSourceNameProvider =
  VideoFrameSourceNameContext.Provider;

export function useVideoFrameSourceName(): string | undefined {
  return useContext(VideoFrameSourceNameContext);
}
