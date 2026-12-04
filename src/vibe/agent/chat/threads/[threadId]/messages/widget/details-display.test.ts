import { describe, expect, it } from "bun:test";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";

import type { ToolCall } from "../../../../db";
import { DetailsDisplay } from "../../../../settings/enum";
import { scopedTranslation } from "../../../../settings/i18n";
import { useCollapseState } from "../hooks/use-collapse-state";
import {
  getForcedCollapsed,
  getToolImageUrls,
  getToolMessageDisplay,
  isImageInText,
  isQuestionsAndAnswersOnly,
  stripThinking,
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

const key = { messageId: "m1", sectionType: "tool" as const, sectionIndex: 0 };

describe("getForcedCollapsed", () => {
  it("keeps the automatic behaviour by default", () => {
    expect(getForcedCollapsed(DetailsDisplay.AUTO)).toBeNull();
  });
  it("forces open or folded", () => {
    expect(getForcedCollapsed(DetailsDisplay.EXPANDED)).toBe(false);
    expect(getForcedCollapsed(DetailsDisplay.COLLAPSED)).toBe(true);
  });
  it("only HIDDEN is the Q&A-only mode", () => {
    expect(isQuestionsAndAnswersOnly(DetailsDisplay.HIDDEN)).toBe(true);
    expect(isQuestionsAndAnswersOnly(DetailsDisplay.AUTO)).toBe(false);
    expect(isQuestionsAndAnswersOnly(DetailsDisplay.COLLAPSED)).toBe(false);
  });
});

describe("withDetailsDisplay", () => {
  it("returns the store untouched for AUTO", () => {
    const store = useCollapseState.getState();
    expect(withDetailsDisplay(store, DetailsDisplay.AUTO)).toBe(store);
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

describe("stripThinking", () => {
  it("removes complete, unclosed and orphaned reasoning", () => {
    expect(stripThinking("<think>plan</think>\n\nAnswer")).toBe("Answer");
    expect(stripThinking("Answer <think>still thinking")).toBe("Answer");
    expect(stripThinking("reasoning</think>Answer")).toBe("reasoningAnswer");
    expect(stripThinking("<THINK>a</THINK>b")).toBe("b");
  });
  it("leaves plain answers alone and empties thinking-only content", () => {
    expect(stripThinking("Just an answer")).toBe("Just an answer");
    expect(stripThinking("<think>only reasoning</think>")).toBe("");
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
});

describe("getToolMessageDisplay", () => {
  const image = toolCall({ result: { imageUrl: "https://x/a.png" } });
  const search = toolCall({ result: { results: [] } });

  it("shows the normal tool card outside Q&A mode", () => {
    for (const display of [
      DetailsDisplay.AUTO,
      DetailsDisplay.EXPANDED,
      DetailsDisplay.COLLAPSED,
    ]) {
      expect(getToolMessageDisplay(search, display)).toEqual({ kind: "tool" });
      expect(getToolMessageDisplay(image, display)).toEqual({ kind: "tool" });
    }
  });
  it("Q&A mode hides tools and keeps generated images inline", () => {
    expect(getToolMessageDisplay(search, DetailsDisplay.HIDDEN)).toEqual({
      kind: "none",
    });
    expect(getToolMessageDisplay(image, DetailsDisplay.HIDDEN)).toEqual({
      kind: "images",
      imageUrls: ["https://x/a.png"],
    });
  });
  it("skips images the answer already embeds", () => {
    expect(
      getToolMessageDisplay(
        image,
        DetailsDisplay.HIDDEN,
        "Here it is: ![apple](/api/en-GLOBAL/files/a.png)",
      ),
    ).toEqual({ kind: "none" });
    expect(isImageInText("https://x/a.png?v=1", "see a.png")).toBe(true);
    expect(isImageInText("https://x/a.png", "")).toBe(false);
    expect(isImageInText("https://x/a.png", "no image here")).toBe(false);
  });
  it("never hides a tool that waits for the user's confirmation", () => {
    expect(
      getToolMessageDisplay(
        toolCall({ waitingForConfirmation: true }),
        DetailsDisplay.HIDDEN,
      ),
    ).toEqual({ kind: "tool" });
  });
});
