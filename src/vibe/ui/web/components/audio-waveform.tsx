"use client";

import type { JSX } from "react";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import type { StyleType } from "../utils/style-type";

/** The part of an AnalyserNode the waveform reads; it never connects or closes it. */
export type WaveformAnalyser = Pick<
  AnalyserNode,
  "fftSize" | "getByteTimeDomainData"
>;

export type AudioWaveformProps = {
  /**
   * Analyser of the live microphone, or null when not recording. The recorder
   * owns it: its AudioContext was started inside the user's tap, which iOS
   * requires. A context created here (in an effect) stays suspended on iOS
   * and every bar reads silence.
   */
  analyser: WaveformAnalyser | null;
  /** Whether the recording is paused (stops animation while preserving history) */
  isPaused?: boolean;
  /** Number of bars to display (time points) */
  barCount?: number;

  /** Maximum height for each bar in pixels */
  maxBarHeight?: number;
} & StyleType;

/**
 * Historical time-series audio waveform visualization using Web Audio API
 * Displays entire recording history compressed into fixed bars
 * As recording continues, each bar represents a larger time window (compacted history)
 */
export function AudioWaveform({
  analyser,
  isPaused = false,
  className,
  barCount = 200,
  maxBarHeight = 32,
}: AudioWaveformProps): JSX.Element {
  const [audioLevels, setAudioLevels] = React.useState<number[]>(() =>
    Array.from({ length: barCount }, () => 0),
  );
  const [maxAmplitude, setMaxAmplitude] = React.useState<number>(0);
  const animationFrameRef = React.useRef<number | undefined>(undefined);
  const allSamplesRef = React.useRef<number[]>([]); // All amplitude samples ever captured
  const maxAmplitudeRef = React.useRef<number>(0); // Track max for smoothing
  const isPausedRef = React.useRef(isPaused);
  // Reset displayed levels when the microphone goes away (adjusted during render)
  const [prevDeps, setPrevDeps] = React.useState({ analyser, barCount });
  if (prevDeps.analyser !== analyser || prevDeps.barCount !== barCount) {
    setPrevDeps({ analyser, barCount });
    if (!analyser) {
      setAudioLevels(Array.from({ length: barCount }, () => 0));
      setMaxAmplitude(0);
    }
  }

  // Keep isPausedRef in sync with isPaused prop
  React.useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  React.useEffect(() => {
    if (!analyser) {
      // Reset when not recording (displayed state is reset during render above)
      maxAmplitudeRef.current = 0;
      allSamplesRef.current = [];
      return undefined;
    }

    const dataArray = new Uint8Array(analyser.fftSize);

    let frameCounter = 0;
    const updateInterval = 2; // Update display every N frames for performance

    // Compress entire sample history into barCount bars
    const compressToBarCount = (samples: number[]): number[] => {
      if (samples.length === 0) {
        return Array.from({ length: barCount }, () => 0);
      }

      if (samples.length <= barCount) {
        // Pad on the left so bars grow from right
        return [
          ...Array.from({ length: barCount - samples.length }, () => 0),
          ...samples,
        ];
      }

      // Divide entire history into barCount equal chunks
      const chunkSize = samples.length / barCount;
      const compressed: number[] = [];

      for (let i = 0; i < barCount; i++) {
        const start = Math.floor(i * chunkSize);
        const end = Math.floor((i + 1) * chunkSize);
        const chunk = samples.slice(start, end);
        // Take max peak in each chunk (lossless for peaks)
        const peak = Math.max(...chunk, 0);
        compressed.push(peak);
      }

      return compressed;
    };

    // Animation loop to capture waveform
    const updateWaveform = (): void => {
      // Skip capturing data when paused
      if (isPausedRef.current) {
        animationFrameRef.current = requestAnimationFrame(updateWaveform);
        return;
      }

      // Get time-domain data (amplitude over time)
      analyser.getByteTimeDomainData(dataArray);

      // Calculate RMS amplitude for this frame
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const normalized = (dataArray[i] - 128) / 128;
        sum += normalized * normalized;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      const amplitude = Math.min(1, rms * 3);

      // Add to all samples history
      allSamplesRef.current.push(amplitude);

      // Update display every N frames for better performance
      frameCounter++;
      if (frameCounter >= updateInterval) {
        frameCounter = 0;

        // Compress entire history into bars
        const compressed = compressToBarCount(allSamplesRef.current);

        // Calculate max amplitude for scaling with smoothing
        const currentMax = Math.max(...allSamplesRef.current, 0.01);
        // Minimum scale threshold to avoid noise dominating when quiet
        const minScale = 0.15;
        const effectiveMax = Math.max(currentMax, minScale);

        // Only increase max immediately, but decay slowly when it decreases
        if (effectiveMax > maxAmplitudeRef.current) {
          maxAmplitudeRef.current = effectiveMax;
        } else {
          // Slow decay towards current max
          maxAmplitudeRef.current =
            maxAmplitudeRef.current * 0.98 + effectiveMax * 0.02;
        }

        setMaxAmplitude(maxAmplitudeRef.current);
        setAudioLevels(compressed);
      }

      animationFrameRef.current = requestAnimationFrame(updateWaveform);
    };

    updateWaveform();

    // The analyser and its context belong to the recorder: only stop reading.
    return (): void => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [analyser, barCount]);

  return (
    <div
      className={cn("flex items-center", className)}
      style={{ height: `${maxBarHeight}px` }}
    >
      {audioLevels.map((level, i) => {
        // Normalize all bars by the maximum amplitude in the recording
        // This ensures consistent scaling regardless of when bars were recorded
        const normalizedLevel = maxAmplitude > 0 ? level / maxAmplitude : 0;

        // Only show bar if there's actual amplitude (skip zeros from padding)
        if (level === 0) {
          return (
            <div
              key={i}
              className="flex-1"
              style={{
                height: `${maxBarHeight}px`,
                minWidth: "1px",
              }}
            />
          );
        }

        // Calculate height as percentage - minimum 3% for visibility
        const heightPercent = Math.max(3, normalizedLevel * 100);

        return (
          <div
            key={i}
            className="flex-1 flex flex-col items-center justify-center"
            style={{
              height: `${maxBarHeight}px`,
              minWidth: "1px",
            }}
          >
            {/* Top half (mirrored) */}
            <div
              className="bg-destructive w-full rounded-sm"
              style={{
                height: `${heightPercent / 2}%`,
                transition: "height 0.1s ease-out",
              }}
            />
            {/* Bottom half */}
            <div
              className="bg-destructive w-full rounded-sm"
              style={{
                height: `${heightPercent / 2}%`,
                transition: "height 0.1s ease-out",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
