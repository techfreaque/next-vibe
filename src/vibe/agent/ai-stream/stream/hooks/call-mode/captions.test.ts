import { afterEach, expect, it } from "bun:test";

import { useAIStreamStore } from "../store";
import {
  acceptCallTranscript,
  attachCallSpeech,
  beginCallCaptions,
  beginCallSpeech,
  bindCallSpeech,
  callSpeechSignal,
  canPlayCallAudio,
  discardCallSpeech,
  endCallCaptions,
  failCallReply,
  getCallCaptions,
  getCallInterim,
  interruptCallReply,
  isCallSpeech,
  isInterruptedCallSpeech,
  isCallUserMessage,
  linkCallReply,
  reportCallAudioUnavailable,
  setInterimSpeech,
} from "./captions";

afterEach(() => {
  endCallCaptions();
  useAIStreamStore.getState().setCreditRefusal(false);
});

it("promotes local words into the same uploaded message and replaces them with final STT", () => {
  beginCallCaptions();
  beginCallSpeech();
  setInterimSpeech("write a");
  const file = new File(["recording"], "turn.webm");
  attachCallSpeech(file);
  setInterimSpeech("late recognition");
  expect(getCallCaptions().draftBubble).toBe("write a");
  expect(bindCallSpeech(file, "chat", "utterance")).toBe("write a");
  expect(getCallCaptions().draftBubble).toBeNull();
  expect(getCallInterim("chat", "utterance")).toBe("write a");
  acceptCallTranscript("other chat", "utterance");
  expect(getCallInterim("chat", "utterance")).toBe("write a");
  acceptCallTranscript("chat", "utterance");
  expect(getCallInterim("chat", "utterance")).toBeNull();
});

it("plays only the reply of the running turn", () => {
  beginCallCaptions();
  beginCallSpeech();
  const file = new File(["samples"], "turn.webm");
  attachCallSpeech(file);
  bindCallSpeech(file, "chat", "user1");
  linkCallReply("chat", "answer1", "user1");
  expect(canPlayCallAudio("chat", "answer1")).toBe(true);
  expect(canPlayCallAudio("other chat", "answer1")).toBe(false);
  expect(canPlayCallAudio("other chat", "normal")).toBe(false);
  interruptCallReply();
  expect(isInterruptedCallSpeech(file)).toBe(true);
  expect(canPlayCallAudio("chat", "answer1")).toBe(false);
  endCallCaptions();
  linkCallReply("chat", "lateTool", "answer1");
  linkCallReply("chat", "lateAnswer", "lateTool");
  expect(canPlayCallAudio("chat", "lateAnswer")).toBe(false);
  expect(canPlayCallAudio("other chat", "normal")).toBe(true);
  expect(isCallUserMessage("chat", "user1")).toBe(true);
  expect(isCallUserMessage("other chat", "user1")).toBe(false);
});

it("discards provisional words on mute or end and preserves a following manual upload", () => {
  beginCallCaptions();
  beginCallSpeech();
  setInterimSpeech("unsubmitted words");
  discardCallSpeech();
  expect(getCallCaptions().draftBubble).toBeNull();
  setInterimSpeech("late");
  expect(getCallCaptions().interim).toBeNull();
  endCallCaptions();
  const manual = new File(["manual"], "note.webm");
  expect(isCallSpeech(manual)).toBe(false);
  expect(bindCallSpeech(manual, "chat", "ordinary")).toBeNull();
  expect(isCallUserMessage("chat", "ordinary")).toBe(false);
});

it("cancels the pending upload on hangup without any local recognition results", () => {
  beginCallCaptions();
  beginCallSpeech();
  const file = new File(["samples"], "voice.webm");
  attachCallSpeech(file);
  expect(bindCallSpeech(file, "chat", "user")).toBeNull();
  const pending = callSpeechSignal(file);
  expect(pending?.aborted).toBe(false);
  endCallCaptions();
  expect(pending?.aborted).toBe(true);
  beginCallCaptions();
  expect(isInterruptedCallSpeech(file)).toBe(true);
});

it("reports only a stream failure from the active voice turn", () => {
  beginCallCaptions();
  beginCallSpeech();
  const file = new File(["samples"], "turn.webm");
  attachCallSpeech(file);
  bindCallSpeech(file, "chat", "user");
  linkCallReply("chat", "assistant", "user");
  failCallReply("other", "assistant", null, { status: 402 });
  failCallReply("chat", "unrelated", null, { status: 402 });
  expect(getCallCaptions().failed).toBe(false);
  expect(useAIStreamStore.getState().creditRefusal).toBe(false);
  failCallReply("chat", "error", "assistant", {
    key: "errorTypes.payment_required",
  });
  expect(useAIStreamStore.getState().creditRefusal).toBe(true);
  expect(getCallCaptions().failed).toBe(true);
  endCallCaptions();
  beginCallCaptions();
  failCallReply("chat", "error", "assistant");
  expect(getCallCaptions().failed).toBe(false);
});

it("retains the text turn and ignores stale or unrelated speech-provider failures", () => {
  beginCallCaptions();
  beginCallSpeech();
  const file = new File(["samples"], "recording.webm");
  attachCallSpeech(file);
  bindCallSpeech(file, "chat", "speaker");
  linkCallReply("chat", "response", "speaker");
  expect(reportCallAudioUnavailable("other", "response")).toBe(false);
  expect(getCallCaptions().audioUnavailable).toBe(false);
  expect(reportCallAudioUnavailable("chat", "response")).toBe(true);
  expect(getCallCaptions()).toMatchObject({
    audioUnavailable: true,
    active: true,
    failed: false,
  });
  beginCallSpeech();
  expect(reportCallAudioUnavailable("chat", "response")).toBe(true);
  expect(getCallCaptions().audioUnavailable).toBe(false);
});
