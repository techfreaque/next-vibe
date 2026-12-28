import { describe, expect, it } from "bun:test";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import type { MessageMetadata, ToolCall } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  DetailsDisplay,
  DetailsDisplayDB,
  DetailsDisplaySelectableDB,
  DetailsDisplaySelectableOptions,
  normalizeDetailsDisplay,
} from "../../../../settings/enum";
import { scopedTranslation } from "../../../../settings/i18n";
import { useCollapseState } from "../hooks/use-collapse-state";
import {
  buildTurnSegments,
  getForcedCollapsed,
  getLiveStep,
  getToolImageUrls,
  isCompactDisplay,
  isImageInText,
  isNarrationText,
  lastLineSnippet,
  showsToolInAnswersOnly,
  splitDuration,
  splitThinking,
  type StepMessage,
  stripThinking,
  type TurnStep,
  summarizeSteps,
  withDetailsDisplay,
} from "./details-display";

function toolCall(overrides: Partial<ToolCall>): ToolCall {
  return {
    toolCallId: "call-1",
    toolName: "web-search",
    args: {},
    ...overrides,
  };
}

const T0 = new Date("2026-12-04T10:00:00Z").getTime();

function assistant(
  id: string,
  content: string,
  second = 0,
  metadata: MessageMetadata = {},
): StepMessage {
  return {
    id,
    role: ChatMessageRole.ASSISTANT,
    content,
    metadata,
    createdAt: new Date(T0 + second * 1000),
  };
}

function tool(id: string, call: Partial<ToolCall>, second = 0): StepMessage {
  return {
    id,
    role: ChatMessageRole.TOOL,
    content: null,
    metadata: { toolCall: toolCall(call) },
    createdAt: new Date(T0 + second * 1000),
  };
}

const done = { result: { ok: true } };

type Segments = ReturnType<typeof buildTurnSegments<StepMessage>>;

/** The steps segment at index (asserted), with empty fallbacks for the type checker. */
function stepsAt(
  segments: Segments,
  index: number,
): { steps: TurnStep<StepMessage>[]; durationMs: number | null } {
  const segment = segments[index];
  expect(segment?.kind).toBe("steps");
  return segment?.kind === "steps" ? segment : { steps: [], durationMs: null };
}

const key = { messageId: "m1", sectionType: "tool" as const, sectionIndex: 0 };

describe("modes", () => {
  it("offers Answers only alongside the existing display modes", () => {
    expect(DetailsDisplaySelectableOptions.map((opt) => opt.value)).toEqual([
      DetailsDisplay.AUTO,
      DetailsDisplay.COMPACT,
      DetailsDisplay.EXPANDED,
      DetailsDisplay.COLLAPSED,
      DetailsDisplay.ANSWERS_ONLY,
    ]);
  });
  it("lets settings updates store only the offered choices", () => {
    const offered: string[] = DetailsDisplaySelectableOptions.map(
      (opt) => opt.value,
    );
    const storable: string[] = [...DetailsDisplaySelectableDB];
    expect(storable).toEqual(offered);
  });
  it("keeps the legacy Hidden value parseable for stored rows", () => {
    expect(DetailsDisplayDB).toContain(DetailsDisplay.HIDDEN);
    expect(DetailsDisplayDB).toContain(DetailsDisplay.COMPACT);
  });
  it("uses Compact for missing values and preserves legacy Hidden as Automatic", () => {
    expect(normalizeDetailsDisplay(DetailsDisplay.HIDDEN)).toBe(
      DetailsDisplay.AUTO,
    );
    expect(normalizeDetailsDisplay(null)).toBe(DetailsDisplay.COMPACT);
    expect(normalizeDetailsDisplay(undefined)).toBe(DetailsDisplay.COMPACT);
    for (const value of [
      DetailsDisplay.AUTO,
      DetailsDisplay.COMPACT,
      DetailsDisplay.EXPANDED,
      DetailsDisplay.COLLAPSED,
      DetailsDisplay.ANSWERS_ONLY,
    ]) {
      expect(normalizeDetailsDisplay(value)).toBe(value);
    }
  });
  it("uses the grouped steps rendering only for Compact", () => {
    expect(isCompactDisplay(DetailsDisplay.COMPACT)).toBe(true);
    expect(isCompactDisplay(DetailsDisplay.AUTO)).toBe(false);
    expect(isCompactDisplay(DetailsDisplay.EXPANDED)).toBe(false);
    expect(isCompactDisplay(DetailsDisplay.COLLAPSED)).toBe(false);
    expect(isCompactDisplay(DetailsDisplay.HIDDEN)).toBe(false);
  });
});

describe("Answers only result cards", () => {
  it("keeps tool failures, voice results, and video results", () => {
    expect(showsToolInAnswersOnly(toolCall({ status: "failed" }))).toBe(true);
    expect(
      showsToolInAnswersOnly(
        toolCall({ result: { audioUrl: "https://example.com/voice.mp3" } }),
      ),
    ).toBe(true);
    expect(
      showsToolInAnswersOnly(
        toolCall({ result: { videoUrl: "https://example.com/clip.mp4" } }),
      ),
    ).toBe(true);
  });

  it("leaves image previews to the existing inline renderer", () => {
    expect(
      showsToolInAnswersOnly(
        toolCall({ result: { imageUrl: "https://example.com/picture.png" } }),
      ),
    ).toBe(false);
    expect(showsToolInAnswersOnly(toolCall({ result: { value: 1 } }))).toBe(
      false,
    );
  });
});

describe("getForcedCollapsed", () => {
  it("keeps the automatic behaviour for Automatic, Compact and legacy Hidden", () => {
    expect(getForcedCollapsed(DetailsDisplay.AUTO)).toBeNull();
    expect(getForcedCollapsed(DetailsDisplay.COMPACT)).toBeNull();
    expect(getForcedCollapsed(DetailsDisplay.HIDDEN)).toBeNull();
  });
  it("forces open or folded", () => {
    expect(getForcedCollapsed(DetailsDisplay.EXPANDED)).toBe(false);
    expect(getForcedCollapsed(DetailsDisplay.COLLAPSED)).toBe(true);
  });
});

describe("withDetailsDisplay", () => {
  it("returns the store untouched for Automatic, Compact and legacy Hidden", () => {
    const store = useCollapseState.getState();
    expect(withDetailsDisplay(store, DetailsDisplay.AUTO)).toBe(store);
    expect(withDetailsDisplay(store, DetailsDisplay.COMPACT)).toBe(store);
    expect(withDetailsDisplay(store, DetailsDisplay.HIDDEN)).toBe(store);
  });

  it("replaces the automatic default but keeps manual toggles", () => {
    useCollapseState.setState({ userOverrides: new Map() });
    const collapsed = withDetailsDisplay(
      useCollapseState.getState(),
      DetailsDisplay.COLLAPSED,
    );
    // auto would be "open" (false), the setting folds it
    expect(collapsed.isCollapsed(key, false)).toBe(true);

    const expanded = withDetailsDisplay(
      useCollapseState.getState(),
      DetailsDisplay.EXPANDED,
    );
    expect(expanded.isCollapsed(key, true)).toBe(false);

    // the user opened this section by hand: the forced fold must not win
    useCollapseState.getState().toggleCollapse(key, true);
    const afterToggle = withDetailsDisplay(
      useCollapseState.getState(),
      DetailsDisplay.COLLAPSED,
    );
    expect(afterToggle.isCollapsed(key, true)).toBe(false);
    useCollapseState.setState({ userOverrides: new Map() });
  });
});

describe("splitThinking / stripThinking", () => {
  it("separates complete and unclosed reasoning from the text", () => {
    expect(splitThinking("<think>plan</think>\n\nAnswer")).toEqual({
      thinking: ["plan"],
      thinkingOpen: false,
      text: "Answer",
    });
    expect(splitThinking("<think>a</think>Hi <think>still")).toEqual({
      thinking: ["a", "still"],
      thinkingOpen: true,
      text: "Hi",
    });
  });
  it("removes complete, unclosed and orphaned reasoning", () => {
    expect(stripThinking("<think>plan</think>\n\nAnswer")).toBe("Answer");
    expect(stripThinking("Answer <think>still thinking")).toBe("Answer");
    expect(stripThinking("reasoning</think>Answer")).toBe("reasoningAnswer");
    expect(stripThinking("<THINK>a</THINK>b")).toBe("b");
    expect(stripThinking("Just an answer")).toBe("Just an answer");
    expect(stripThinking("<think>only reasoning</think>")).toBe("");
  });
  it("keeps a table, code block and sentence whole around interleaved reasoning", () => {
    // Compact (beta) moved the reasoning out and left a blank line in its
    // place: the table ended at the break, the rest rendered as raw pipes.
    expect(
      stripThinking(
        "| a | b |\n| --- | --- |\n| 1 | 2 |\n<think>next row</think>| 3 | 4 |\n",
      ),
    ).toBe("| a | b |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |");
    expect(
      stripThinking("| a | b |\n| --- | --- |\n| 1 <think>hm</think>| 2 |"),
    ).toBe("| a | b |\n| --- | --- |\n| 1 | 2 |");
    expect(
      stripThinking(
        "```ts\nconst a = 1;<think>check</think>\nconst b = 2;\n```",
      ),
    ).toBe("```ts\nconst a = 1;\nconst b = 2;\n```");
    expect(
      stripThinking("```ts\nif (x) {<think>wait</think> return 1; }\n```"),
    ).toBe("```ts\nif (x) { return 1; }\n```");
    expect(stripThinking("The answer is<think>hmm</think> 42.")).toBe(
      "The answer is 42.",
    );
    expect(stripThinking("- one\n<think>x</think>- two")).toBe("- one\n- two");
  });
  it("still breaks a paragraph between two finished sentences", () => {
    expect(stripThinking("First point.<think>x</think>Second point.")).toBe(
      "First point.\n\nSecond point.",
    );
  });
});

describe("buildTurnSegments", () => {
  it("folds thinking, tools and short narration into one row; the answer stays visible", () => {
    const segments = buildTurnSegments([
      assistant("a1", "<think>plan</think>Let me look that up.", 0),
      tool("t1", done, 3),
      assistant("a2", "<think>more</think>One more check.", 5),
      tool("t2", done, 7),
      assistant("a3", "<think>got it</think>Here is the answer.", 12),
    ]);
    expect(segments.map((s) => s.kind)).toEqual(["steps", "content"]);
    const steps = stepsAt(segments, 0);
    expect(steps.steps.map((s) => s.kind)).toEqual([
      "thinking",
      "narration",
      "tool",
      "thinking",
      "narration",
      "tool",
      "thinking",
    ]);
    // a1 started at 0 s, the answer message at 12 s
    expect(steps.durationMs).toBe(12_000);
    expect(segments[1]).toMatchObject({
      kind: "content",
      text: "Here is the answer.",
    });
  });

  it("never folds the answer when steps follow it (silent rename, support form)", () => {
    // Prod 2026-12-05: a short answer followed by a rename-thread call folded
    // into the step row; only the row showed, the answer was gone.
    const finished = buildTurnSegments([
      assistant("a1", "<think>plan</think>Let me check.", 0),
      tool("t1", done, 2),
      assistant("a2", "<think>ok</think>Done: 6 files deleted.", 5),
      tool("t2", { toolName: "rename-thread", ...done }, 6),
    ]);
    expect(finished.map((s) => s.kind)).toEqual(["steps", "content", "steps"]);
    expect(finished[1]).toMatchObject({
      kind: "content",
      text: "Done: 6 files deleted.",
    });
    expect(stepsAt(finished, 0).steps.map((s) => s.kind)).toEqual([
      "thinking",
      "narration",
      "tool",
      "thinking",
    ]);

    // Streaming: the rename runs while the answer is already complete.
    const streaming = buildTurnSegments([
      assistant("a1", "<think>plan</think>Short answer.", 0),
      tool("t1", { toolName: "rename-thread" }, 1),
    ]);
    expect(streaming.map((s) => s.kind)).toEqual(["steps", "content", "steps"]);
    expect(getLiveStep(stepsAt(streaming, 2).steps)).toMatchObject({
      kind: "tool",
      running: true,
    });

    // While a tool runs before any answer, its lead-in text shows; once the
    // answer arrives it folds as narration.
    const beforeAnswer = buildTurnSegments([
      assistant("a1", "Let me look that up.", 0, { isStreaming: true }),
      tool("t1", {}, 1),
    ]);
    expect(beforeAnswer.map((s) => s.kind)).toEqual(["content", "steps"]);

    // Several step runs with answers in between: only the last text counts
    // as the answer, earlier short texts stay narration.
    const runs = buildTurnSegments([
      assistant("a1", "Step one.", 0),
      tool("t1", done, 1),
      assistant("a2", "Step two.", 2),
      tool("t2", done, 3),
      assistant("a3", "Final answer.", 4),
      tool("t3", { toolName: "rename-thread", ...done }, 5),
      tool("t4", done, 6),
    ]);
    expect(runs.map((s) => s.kind)).toEqual(["steps", "content", "steps"]);
    expect(runs[1]).toMatchObject({ text: "Final answer." });
    expect(stepsAt(runs, 2).steps).toHaveLength(2);
  });

  it("keeps long or rich in-between text visible and splits the run there", () => {
    const longText = "x".repeat(700);
    const segments = buildTurnSegments([
      assistant("a1", longText, 0),
      tool("t1", done, 1),
      assistant("a2", "Table:\n| a | b |\n|---|---|", 2),
      tool("t2", done, 3),
      assistant("a3", "Done.", 4),
    ]);
    expect(segments.map((s) => s.kind)).toEqual([
      "content",
      "steps",
      "content",
      "steps",
      "content",
    ]);
    expect(isNarrationText("Let me check.")).toBe(true);
    expect(isNarrationText("![img](https://x/a.png)")).toBe(false);
    expect(isNarrationText("```ts\nx\n```")).toBe(false);
  });

  it("keeps a short story visible when its picture follows", () => {
    const segments = buildTurnSegments([
      assistant("a1", '"That\'s mine."\n\n"Poetic license."', 0),
      tool("t1", done, 1),
      assistant("a2", "There it is.", 2),
    ]);
    expect(segments.map((s) => s.kind)).toEqual([
      "content",
      "steps",
      "content",
    ]);
    expect(isNarrationText("Snow ticked against the shutters. ".repeat(12))).toBe(
      false,
    );
  });

  it("never folds a tool that waits for confirmation, errors or compaction", () => {
    const segments = buildTurnSegments([
      assistant("a1", "<think>plan</think>", 0),
      tool("t1", { waitingForConfirmation: true }, 1),
      {
        id: "e1",
        role: ChatMessageRole.ERROR,
        content: "boom",
        metadata: {},
        createdAt: new Date(T0),
      },
      assistant("c1", "summary", 2, { isCompacting: true }),
    ]);
    expect(segments.map((s) => s.kind)).toEqual([
      "steps",
      "pendingTool",
      "error",
      "compacting",
    ]);
  });

  it("keeps consent failures visible, including wrapped tool results", () => {
    const refusal = {
      success: false,
      message: "Consent required",
      errorType: ErrorResponseTypes.CONSENT_REQUIRED,
    };
    const segments = buildTurnSegments([
      tool("t1", { result: refusal }),
      tool("t2", { result: { result: { result: refusal } } }),
      tool("t3", {
        result: {
          ...refusal,
          errorType: ErrorResponseTypes.FORBIDDEN,
        },
      }),
    ]);
    expect(segments.map((segment) => segment.kind)).toEqual([
      "pendingTool",
      "pendingTool",
      "steps",
    ]);
  });

  it("drops synthetic *_gen tool messages and empty assistant steps", () => {
    const segments = buildTurnSegments([
      assistant("a1", "", 0, {
        generatedMedia: {
          type: "image",
          url: "u",
          prompt: "p",
          modelId: "m",
          creditCost: 1,
        },
      }),
      tool("t1", { toolName: "image_gen", ...done }, 1),
      assistant("a2", "", 2),
    ]);
    expect(segments.map((s) => s.kind)).toEqual(["content"]);
  });

  it("lifts generated images out of the fold unless the answer embeds them", () => {
    const image = {
      toolName: "generate_image",
      args: { prompt: "a red apple" },
      result: { imageUrl: "https://x/apple.png" },
    };
    const shown = buildTurnSegments([
      tool("t1", image, 0),
      assistant("a1", "Here you go.", 4),
    ]);
    expect(shown[0]).toMatchObject({
      kind: "steps",
      images: [{ url: "https://x/apple.png", prompt: "a red apple" }],
    });
    const embedded = buildTurnSegments([
      tool("t1", image, 0),
      assistant("a1", "![apple](/api/files/apple.png)", 4),
    ]);
    expect(embedded[0]).toMatchObject({ kind: "steps", images: [] });
  });

  it("lifts download links out of the fold so old files stay clickable", () => {
    const run = {
      toolName: "run-code",
      result: {
        outputFiles: [
          {
            path: "/documents/exports/shops.xlsx",
            downloadUrl:
              "https://x/api/cortex/read?download=true&path=%2Fa%2Fshops.xlsx",
          },
        ],
      },
    };
    const first = buildTurnSegments([
      tool("t1", run, 0),
      assistant("a1", "Done.", 4),
    ]);
    expect(first[0]).toMatchObject({
      kind: "steps",
      files: [{ name: "shops.xlsx" }],
    });
    // The next turn does not change the earlier turn's segments.
    const later = buildTurnSegments([
      tool("t1", run, 0),
      assistant("a1", "Done.", 4),
    ]);
    expect(later[0]).toEqual(first[0]);
    const embedded = buildTurnSegments([
      tool("t1", run, 0),
      assistant(
        "a1",
        "[file](https://x/api/cortex/read?download=true&path=%2Fa%2Fshops.xlsx)",
        4,
      ),
    ]);
    expect(embedded[0]).toMatchObject({ kind: "steps", files: [] });
  });

  it("streams: an open thinking section is the live step", () => {
    const segments = buildTurnSegments([
      assistant("a1", "<think>Checking the docs\nthen the **API**", 0, {
        isStreaming: true,
      }),
    ]);
    expect(segments).toHaveLength(1);
    const steps = stepsAt(segments, 0);
    expect(steps.steps[0]).toMatchObject({ kind: "thinking", isOpen: true });
    expect(getLiveStep(steps.steps)).toEqual({
      kind: "thinking",
      snippet: "then the API",
    });
  });

  it("live step: a running tool", () => {
    const segments = buildTurnSegments([
      assistant("a1", "<think>plan</think>", 0),
      tool("t1", {}, 1),
    ]);
    const steps = stepsAt(segments, 0);
    expect(getLiveStep(steps.steps)).toMatchObject({
      kind: "tool",
      running: true,
    });
  });
});

describe("summarizeSteps", () => {
  it("counts thinking, tools and failures", () => {
    const segments = buildTurnSegments([
      assistant("a1", "<think>plan</think>", 0),
      tool("t1", done, 1),
      tool("t2", { status: "failed" }, 2),
      tool("t3", { result: { success: false } }, 3),
    ]);
    const steps = stepsAt(segments, 0);
    expect(summarizeSteps(steps.steps)).toEqual({
      thinkingCount: 1,
      toolCount: 3,
      failedToolCount: 2,
      declinedToolCount: 0,
      stoppedToolCount: 0,
    });
    // trailing run without timing on its tools: unknown duration
    expect(steps.durationMs).toBeNull();
  });
});

describe("helpers", () => {
  it("lastLineSnippet keeps the newest line without markdown noise", () => {
    expect(lastLineSnippet("first\n\n- **second** line\n")).toBe("second line");
    expect(lastLineSnippet("y".repeat(300))).toHaveLength(140);
  });
  it("splitDuration rounds to at least one second", () => {
    expect(splitDuration(200)).toEqual({ minutes: 0, seconds: 1 });
    expect(splitDuration(125_400)).toEqual({ minutes: 2, seconds: 5 });
  });
});

describe("getToolImageUrls", () => {
  it("finds a generate_image result", () => {
    expect(
      getToolImageUrls(
        toolCall({
          toolName: "generate_image",
          result: { imageUrl: "https://x/a.png", creditCost: 3 },
        }),
      ),
    ).toEqual(["https://x/a.png"]);
  });
  it("finds the image when execute-tool wraps the call, without duplicates", () => {
    expect(
      getToolImageUrls(
        toolCall({
          toolName: "execute-tool",
          result: {
            result: { imageUrl: "https://x/b.png" },
            items: [{ imageUrl: "https://x/b.png" }],
          },
        }),
      ),
    ).toEqual(["https://x/b.png"]);
  });
  it("ignores errors, empty and missing results", () => {
    expect(getToolImageUrls(toolCall({}))).toEqual([]);
    expect(getToolImageUrls(toolCall({ result: { imageUrl: "" } }))).toEqual(
      [],
    );
    expect(
      getToolImageUrls(
        toolCall({
          result: { imageUrl: "https://x/c.png" },
          error: fail({
            message: scopedTranslation
              .scopedT("en-US")
              .t("get.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          }),
        }),
      ),
    ).toEqual([]);
  });
  it("isImageInText matches the URL or its file name", () => {
    expect(isImageInText("https://x/a.png?v=1", "see a.png")).toBe(true);
    expect(isImageInText("https://x/a.png", "")).toBe(false);
    expect(isImageInText("https://x/a.png", "no image here")).toBe(false);
  });
});

it("keeps the preparing box and a wrapped image refusal visible in Compact mode", () => {
  const request = { prompt: "A red kite over a blue lake" };
  const preparing = tool("preparing", {
    toolName: "",
    isInputStreaming: true,
  });
  const image = tool("image", {
    toolName: "execute-tool",
    args: { toolName: "generate_image", input: request },
    result: {
      result: {
        imageUrl: "",
        refusal: {
          kind: "contentPolicy",
          message: "The provider declined the prompt.",
        },
      },
    },
  });
  expect(
    buildTurnSegments([preparing, image]).map((segment) => segment.kind),
  ).toEqual(["pendingTool", "pendingTool"]);
});

it("counts a declined call and a stopped call apart from a call that failed", () => {
  const refused = {
    isConfirmed: false,
    error: fail({
      message: scopedTranslation.scopedT("en-US").t("get.errors.server.title"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    }),
  };
  const segments = buildTurnSegments([
    assistant("a1", "<think>plan</think>", 0),
    tool("t1", { ...refused, isDeclined: true }, 1),
    tool("t2", refused, 2),
    tool("t3", { ...refused, isConfirmed: true, isStopped: true }, 3),
    tool("t4", { status: "failed", isStopped: true }, 4),
  ]);
  const steps = segments.flatMap((segment) =>
    segment.kind === "steps" ? segment.steps : [],
  );
  expect(summarizeSteps(steps)).toMatchObject({
    failedToolCount: 1,
    declinedToolCount: 1,
    stoppedToolCount: 2,
  });
});
