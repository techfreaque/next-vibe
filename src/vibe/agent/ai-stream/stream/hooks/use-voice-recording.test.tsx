/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { JSDOM } from "jsdom";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { act, type JSX } from "react";
import { createRoot } from "react-dom/client";

import * as sttHooks from "../../../media/speech-to-text/hooks";
import type { DirectRecordingResult } from "../../../media/speech-to-text/recording";
import {
  useVoiceRecording,
  type UseVoiceRecordingReturn,
} from "./use-voice-recording";

const testUser: JwtPayloadType = {
  isPublic: false,
  id: "00000000-0000-0000-0000-000000000001",
  leadId: "00000000-0000-0000-0000-000000000002",
  roles: [],
};

function createLogger(): {
  logger: EndpointLogger;
  error: ReturnType<typeof mock<EndpointLogger["error"]>>;
  warn: ReturnType<typeof mock<EndpointLogger["warn"]>>;
} {
  const error = mock<EndpointLogger["error"]>(() => undefined);
  const warn = mock<EndpointLogger["warn"]>(() => undefined);
  return {
    error,
    warn,
    logger: {
      error,
      warn,
      info: () => undefined,
      debug: () => undefined,
      vibe: () => undefined,
      isDebugEnabled: false,
    },
  };
}

function createDomHarness(): {
  container: HTMLDivElement;
  cleanup: () => void;
} {
  const dom = new JSDOM("<!doctype html><body></body>");
  const globals = ["window", "document", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = globals.map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  return {
    container,
    cleanup: () => {
      for (const [key, descriptor] of previous) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
      dom.window.close();
    },
  };
}

let latest: UseVoiceRecordingReturn | null = null;

function Probe({
  canSubmitAudio,
  onSubmitAudio,
  logger,
}: {
  canSubmitAudio?: () => Promise<boolean>;
  onSubmitAudio: (file: File) => Promise<void>;
  logger: EndpointLogger;
}): JSX.Element {
  latest = useVoiceRecording({
    currentValue: "",
    onValueChange: () => undefined,
    canSubmitAudio,
    onSubmitAudio,
    user: testUser,
    logger,
    locale: "en-GLOBAL",
  });
  return <span />;
}

describe("useVoiceRecording direct submit guards (prod 3FP8DJOVJOhEr4yP)", () => {
  const restoreSpies: Array<() => void> = [];

  afterEach(() => {
    latest = null;
    while (restoreSpies.length > 0) {
      restoreSpies.pop()?.();
    }
  });

  it("ignores submitVoice while already processing and not recording", async () => {
    const stopRecordingAndGetBlob = mock(async () => null);
    const spy = spyOn(sttHooks, "useEdenAISpeech").mockReturnValue({
      isRecording: false,
      isPaused: false,
      isProcessing: true,
      startRecording: async () => undefined,
      stopRecording: () => undefined,
      stopRecordingAndGetBlob,
      cancelRecording: () => undefined,
      pauseRecording: () => undefined,
      resumeRecording: () => undefined,
      toggleRecording: async () => undefined,
      togglePause: () => undefined,
      error: null,
      creditRecovery: undefined,
      creditAllowance: undefined,
      transcript: "",
      analyser: null,
      clearError: () => undefined,
      hasSavedAudio: false,
      retryTranscription: async () => undefined,
      downloadSavedAudio: () => undefined,
    });
    restoreSpies.push(() => spy.mockRestore());

    const { logger, error, warn } = createLogger();
    const onSubmitAudio = mock(async () => undefined);
    const harness = createDomHarness();
    let root: ReturnType<typeof createRoot> | undefined;
    try {
      await act(async () => {
        root = createRoot(harness.container);
        root.render(<Probe onSubmitAudio={onSubmitAudio} logger={logger} />);
      });
      await act(async () => {
        await latest?.submitVoice();
      });
      expect(stopRecordingAndGetBlob).not.toHaveBeenCalled();
      expect(onSubmitAudio).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      await act(async () => root?.unmount());
      harness.cleanup();
    }
  });

  it("deduplicates concurrent submitAudioDirectly calls while awaiting recorder stop", async () => {
    let releaseBlob: ((value: DirectRecordingResult | null) => void) | null =
      null;
    const stopRecordingAndGetBlob = mock(
      () =>
        new Promise<DirectRecordingResult | null>((resolve) => {
          releaseBlob = resolve;
        }),
    );
    const spy = spyOn(sttHooks, "useEdenAISpeech").mockReturnValue({
      isRecording: true,
      isPaused: false,
      isProcessing: false,
      startRecording: async () => undefined,
      stopRecording: () => undefined,
      stopRecordingAndGetBlob,
      cancelRecording: () => undefined,
      pauseRecording: () => undefined,
      resumeRecording: () => undefined,
      toggleRecording: async () => undefined,
      togglePause: () => undefined,
      error: null,
      creditRecovery: undefined,
      creditAllowance: undefined,
      transcript: "",
      analyser: null,
      clearError: () => undefined,
      hasSavedAudio: false,
      retryTranscription: async () => undefined,
      downloadSavedAudio: () => undefined,
    });
    restoreSpies.push(() => spy.mockRestore());

    const { logger, error, warn } = createLogger();
    const onSubmitAudio = mock(async () => undefined);
    const harness = createDomHarness();
    let root: ReturnType<typeof createRoot> | undefined;
    try {
      await act(async () => {
        root = createRoot(harness.container);
        root.render(<Probe onSubmitAudio={onSubmitAudio} logger={logger} />);
      });
      const audioFile = new File([new Uint8Array(1024)], "recording.webm", {
        type: "audio/webm",
      });
      let first: Promise<void> | undefined;
      let second: Promise<void> | undefined;
      await act(async () => {
        first = latest?.submitAudioDirectly();
        second = latest?.submitAudioDirectly();
        releaseBlob?.({ status: "ready", file: audioFile });
        await Promise.all([first, second]);
      });
      expect(stopRecordingAndGetBlob).toHaveBeenCalledTimes(1);
      expect(onSubmitAudio).toHaveBeenCalledTimes(1);
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      await act(async () => root?.unmount());
      harness.cleanup();
    }
  });

  it("keeps the recording, paused, when the chat cannot send it", async () => {
    const stopRecordingAndGetBlob = mock(async () => null);
    const togglePause = mock(() => undefined);
    const spy = spyOn(sttHooks, "useEdenAISpeech").mockReturnValue({
      isRecording: true,
      isPaused: false,
      isProcessing: false,
      startRecording: async () => undefined,
      stopRecording: () => undefined,
      stopRecordingAndGetBlob,
      cancelRecording: () => undefined,
      pauseRecording: () => undefined,
      resumeRecording: () => undefined,
      toggleRecording: async () => undefined,
      togglePause,
      error: null,
      creditRecovery: undefined,
      creditAllowance: undefined,
      transcript: "",
      analyser: null,
      clearError: () => undefined,
      hasSavedAudio: false,
      retryTranscription: async () => undefined,
      downloadSavedAudio: () => undefined,
    });
    restoreSpies.push(() => spy.mockRestore());

    const { logger } = createLogger();
    const onSubmitAudio = mock(async () => undefined);
    const harness = createDomHarness();
    let root: ReturnType<typeof createRoot> | undefined;
    try {
      await act(async () => {
        root = createRoot(harness.container);
        root.render(
          <Probe
            canSubmitAudio={async () => false}
            onSubmitAudio={onSubmitAudio}
            logger={logger}
          />,
        );
      });
      await act(async () => {
        await latest?.submitAudioDirectly();
      });
      expect(stopRecordingAndGetBlob).not.toHaveBeenCalled();
      expect(onSubmitAudio).not.toHaveBeenCalled();
      expect(togglePause).toHaveBeenCalledTimes(1);
    } finally {
      await act(async () => root?.unmount());
      harness.cleanup();
    }
  });
});
