"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useCallback, useEffect, useRef, useState } from "react";

import { useEdenAISpeech } from "../../speech-to-text/hooks";
import { scopedTranslation } from "./i18n";

export const VOICE_RECORDING_MAX_SECONDS = 30;

interface RecordedSample {
  file: File;
  seconds: number;
  url: string;
}

/** Give streamed browser recordings a seekable container with a measured duration. */
async function prepareSample(file: File): Promise<RecordedSample> {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    const samples = audio
      .getChannelData(0)
      .subarray(0, audio.sampleRate * VOICE_RECORDING_MAX_SECONDS);
    const wave = new DataView(new ArrayBuffer(44 + samples.length * 2));
    wave.setUint32(0, 0x52494646); // RIFF
    wave.setUint32(4, wave.byteLength - 8, true);
    wave.setUint32(8, 0x57415645); // WAVE
    wave.setUint32(12, 0x666d7420); // fmt
    wave.setUint32(16, 16, true);
    wave.setUint16(20, 1, true); // PCM
    wave.setUint16(22, 1, true); // Mono
    wave.setUint32(24, audio.sampleRate, true);
    wave.setUint32(28, audio.sampleRate * 2, true);
    wave.setUint16(32, 2, true);
    wave.setUint16(34, 16, true);
    wave.setUint32(36, 0x64617461); // data
    wave.setUint32(40, wave.byteLength - 44, true);
    let offset = 44;
    for (const value of samples) {
      const sample = Math.max(-1, Math.min(1, value));
      wave.setInt16(offset, sample * 0x7fff, true);
      offset += 2;
    }
    const wav = new File([wave.buffer], "voice-sample.wav", {
      type: "audio/wav",
    });
    return {
      file: wav,
      seconds: Math.round((samples.length / audio.sampleRate) * 10) / 10,
      url: URL.createObjectURL(wav),
    };
  } finally {
    await context.close();
  }
}

export function useSampleRecording(
  user: JwtPayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): {
  recording: boolean;
  pending: boolean;
  elapsed: number;
  sample: RecordedSample | null;
  error: string | null;
  analyser: AnalyserNode | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  discard: () => void;
} {
  const { t } = scopedTranslation.scopedT(locale);
  const {
    cancelRecording,
    clearError,
    error,
    isRecording,
    startRecording,
    stopRecordingAndGetBlob,
    analyser,
  } = useEdenAISpeech({ user, locale, logger });
  const session = useRef<AbortController | null>(null);
  const finishing = useRef(false);
  const [pending, setPending] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [sample, setSample] = useState<RecordedSample | null>(null);
  const [prepFailed, setPrepFailed] = useState(false);

  useEffect(() => {
    return (): void => {
      session.current?.abort();
      // The stop handler owns cleanup once the recorder is sealing its file.
      if (session.current && !finishing.current) {
        cancelRecording();
      }
    };
  }, [cancelRecording]);

  useEffect(() => {
    return (): void => {
      if (sample) {
        URL.revokeObjectURL(sample.url);
      }
    };
  }, [sample]);

  const discard = (): void => {
    session.current?.abort();
    session.current = null;
    cancelRecording();
    setSample(null);
    setPending(false);
    setPrepFailed(false);
  };

  const start = async (): Promise<void> => {
    if (finishing.current || isRecording || pending) {
      return;
    }
    const controller = new AbortController();
    session.current = controller;
    setElapsed(0);
    setSample(null);
    setPrepFailed(false);
    clearError();
    setPending(true);
    await startRecording(controller.signal);
    if (!controller.signal.aborted) {
      setPending(false);
    }
  };

  const stop = useCallback(async (): Promise<void> => {
    if (finishing.current) {
      return;
    }
    const controller = new AbortController();
    session.current = controller;
    finishing.current = true;
    setPending(true);
    try {
      const clip = await stopRecordingAndGetBlob();
      if (clip?.status === "ready" && !controller.signal.aborted) {
        const prepared = await prepareSample(clip.file);
        if (controller.signal.aborted) {
          URL.revokeObjectURL(prepared.url);
        } else {
          setSample(prepared);
        }
      }
    } catch (cause) {
      logger.error(
        "Could not prepare recorded voice sample",
        parseError(cause),
      );
      if (!controller.signal.aborted) {
        setPrepFailed(true);
      }
    } finally {
      finishing.current = false;
      if (!controller.signal.aborted) {
        session.current = null;
        setPending(false);
      }
    }
  }, [logger, stopRecordingAndGetBlob]);

  useEffect(() => {
    if (!isRecording) {
      return undefined;
    }
    const started = Date.now();
    const clock = setInterval(
      () =>
        setElapsed(
          Math.min(
            VOICE_RECORDING_MAX_SECONDS,
            Math.floor((Date.now() - started) / 1000),
          ),
        ),
      200,
    );
    const limit = setTimeout(
      () => void stop(),
      VOICE_RECORDING_MAX_SECONDS * 1000,
    );
    return (): void => {
      clearInterval(clock);
      clearTimeout(limit);
    };
  }, [isRecording, stop]);

  return {
    recording: isRecording,
    pending,
    elapsed,
    sample,
    error: prepFailed ? t("recording.failed") : error,
    analyser,
    start,
    stop,
    discard,
  };
}
