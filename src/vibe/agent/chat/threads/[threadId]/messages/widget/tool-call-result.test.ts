import { describe, expect, it } from "bun:test";

import browserClickDefinition from "next-vibe/agent/tools/browser/click/definition";
import cortexDeleteDefinition from "next-vibe/agent/cortex/delete/definition";
import cortexEditDefinition from "next-vibe/agent/cortex/edit/definition";
import cortexMkdirDefinition from "next-vibe/agent/cortex/mkdir/definition";
import cortexMoveDefinition from "next-vibe/agent/cortex/move/definition";
import cortexReadDefinition from "next-vibe/agent/cortex/read/definition";
import cortexWriteDefinition from "next-vibe/agent/cortex/write/definition";
import videoUpscaleDefinition from "next-vibe/agent/media/video-upscale/definition";
import awaitTaskDefinition from "next-vibe/execute-tool/await-task/definition";
import executeToolDefinition from "next-vibe/execute-tool/definition";

import {
  argumentsForDisplay,
  hasDetails,
  hasToolAnswer,
  isToolCallDone,
  unwrapDirectToolResult,
} from "./tool-call-result";

describe("unwrapDirectToolResult", () => {
  it("unwraps { result: actualData } for direct pinned tools without a result field", () => {
    const inner = {
      responsePath: "/memories/notes.md",
      content: "hello",
      readonly: false,
      size: 5,
      truncated: false,
      nodeType: "file",
      updatedAt: "2026-12-20T14:00:00.000Z",
    };

    const unwrapped = unwrapDirectToolResult(
      { result: inner },
      cortexReadDefinition.GET,
      { isExecuteTool: false, isAwaitTaskOuter: false },
    );

    expect(unwrapped).toEqual(inner);
  });

  it("keeps flat direct tool results unchanged", () => {
    const flat = {
      responsePath: "/documents/report.md",
      content: "summary",
      readonly: false,
    };

    const unwrapped = unwrapDirectToolResult(flat, cortexReadDefinition.GET, {
      isExecuteTool: false,
      isAwaitTaskOuter: false,
    });

    expect(unwrapped).toEqual(flat);
  });

  it("preserves { result: ... } for execute-tool and await-task", () => {
    const envelope = {
      result: { responsePath: "/memories/notes.md", content: "hello" },
    };

    expect(
      unwrapDirectToolResult(envelope, executeToolDefinition.POST, {
        isExecuteTool: true,
        isAwaitTaskOuter: false,
      }),
    ).toEqual(envelope);

    expect(
      unwrapDirectToolResult(envelope, awaitTaskDefinition.POST, {
        isExecuteTool: false,
        isAwaitTaskOuter: true,
      }),
    ).toEqual(envelope);
  });

  it("preserves { result: ... } when the endpoint definition itself declares a result field", () => {
    const payload = { result: { clicked: true } };

    expect(
      unwrapDirectToolResult(payload, browserClickDefinition.POST, {
        isExecuteTool: false,
        isAwaitTaskOuter: false,
      }),
    ).toEqual(payload);
  });

  it("does not unwrap non-object result values or multi-key objects", () => {
    const primitiveResult = { result: "ok" };
    expect(
      unwrapDirectToolResult(primitiveResult, cortexReadDefinition.GET, {
        isExecuteTool: false,
        isAwaitTaskOuter: false,
      }),
    ).toEqual(primitiveResult);

    const multiKey = {
      result: { responsePath: "/memories/a.md" },
      extra: true,
    };
    expect(
      unwrapDirectToolResult(multiKey, cortexReadDefinition.GET, {
        isExecuteTool: false,
        isAwaitTaskOuter: false,
      }),
    ).toEqual(multiKey);
  });
});

describe("titles of tools that change something (T-44)", () => {
  const finished = {
    isPartial: false,
    hasResult: true,
    hasError: false,
    isWaitingForConfirmation: false,
    isParkedBackground: false,
    status: undefined,
  };

  it("counts a call as done only after it succeeded", () => {
    expect(isToolCallDone(finished)).toBe(true);
    // A remote task may finish without a result payload.
    expect(
      isToolCallDone({ ...finished, hasResult: false, status: "completed" }),
    ).toBe(true);
    for (const state of [
      { hasResult: false, isWaitingForConfirmation: true },
      { hasResult: false },
      { hasError: true },
      { isPartial: true },
      { isParkedBackground: true },
    ]) {
      expect(isToolCallDone({ ...finished, ...state })).toBe(false);
    }
  });

  it("names the action before and the change after, in every language", () => {
    const path = { path: "/documents/a.md" };
    const move = { from: "/documents/a.md", to: "/documents/b.md" };
    const titles = (
      [
        "en-US",
        "de-DE",
        "pl-PL",
        "es-ES",
        "fr-FR",
        "it-IT",
        "sk-SK",
        "hi-IN",
        "id-ID",
        "pt-BR",
      ] as const
    ).flatMap((locale) => {
      const pairs = [false, true].map((done) => {
        const del = cortexDeleteDefinition.DELETE.dynamicTitle?.({
          done,
          request: path,
        });
        const edit = cortexEditDefinition.PATCH.dynamicTitle?.({
          done,
          request: path,
        });
        const write = cortexWriteDefinition.POST.dynamicTitle?.({
          done,
          request: path,
        });
        const mkdir = cortexMkdirDefinition.POST.dynamicTitle?.({
          done,
          request: path,
        });
        const moved = cortexMoveDefinition.POST.dynamicTitle?.({
          done,
          request: move,
        });
        return [
          del &&
            cortexDeleteDefinition.DELETE.scopedTranslation
              .scopedT(locale)
              .t(del.message, del.messageParams),
          edit &&
            cortexEditDefinition.PATCH.scopedTranslation
              .scopedT(locale)
              .t(edit.message, edit.messageParams),
          write &&
            cortexWriteDefinition.POST.scopedTranslation
              .scopedT(locale)
              .t(write.message, write.messageParams),
          mkdir &&
            cortexMkdirDefinition.POST.scopedTranslation
              .scopedT(locale)
              .t(mkdir.message, mkdir.messageParams),
          moved &&
            cortexMoveDefinition.POST.scopedTranslation
              .scopedT(locale)
              .t(moved.message, moved.messageParams),
        ];
      });
      return (pairs[0] ?? []).map((planned, index) => ({
        planned: String(planned),
        done: String(pairs[1]?.[index]),
      }));
    });
    expect(titles).toHaveLength(50);
    expect(titles[0]).toEqual({
      planned: "Delete /documents/a.md",
      done: "Deleted /documents/a.md",
    });
    expect(titles[5]).toEqual({
      planned: "/documents/a.md löschen",
      done: "Gelöscht: /documents/a.md",
    });
    for (const { planned, done } of titles) {
      expect(planned).toContain("/documents/a.md");
      expect(planned).not.toBe(done);
    }
  });
});

describe("the stored result is the tool's answer only once it has one (T-256)", () => {
  const call = {
    toolCallId: "call",
    toolName: "cortex-edit",
    args: { path: "/documents/a.md" },
    result: { responsePath: "/documents/a.md", size: 5 },
  };
  it("counts a finished call, also one from the background", () => {
    expect(hasToolAnswer(call)).toBe(true);
    expect(
      hasToolAnswer({ ...call, callbackMode: "wakeUp", isDeferred: true }),
    ).toBe(true);
  });
  it("not while it waits, runs elsewhere, or after it failed", () => {
    const parked = { status: "waiting_for_confirmation", toolName: "x" };
    for (const other of [
      { waitingForConfirmation: true, result: parked },
      { waitingForConfirmation: true, result: { result: parked } },
      { callbackMode: "detach" as const, result: { hint: "h", taskId: "t" } },
      { callbackMode: "wakeUp" as const, result: { hint: "h", taskId: "t" } },
      { status: "failed" as const },
      { result: { success: false, message: "no" } },
    ]) {
      expect(hasToolAnswer({ ...call, ...other })).toBe(false);
    }
  });
});

// Prod IFGRtzNu7LN9zfCN (2026-12-31 15:34): the card played "video.mp4".
describe("argumentsForDisplay", () => {
  it("drops an argument that only the result may carry", () => {
    expect(
      argumentsForDisplay(
        { videoUrl: "video.mp4", inputVideoUrl: "video.mp4", madeUp: 1 },
        videoUpscaleDefinition.POST,
      ),
    ).toEqual({ inputVideoUrl: "video.mp4", madeUp: 1 });
  });

  it("keeps an argument the tool takes and also returns", () => {
    const args = { path: "/documents/a.md", content: "text" };
    expect(argumentsForDisplay(args, cortexWriteDefinition.POST)).toEqual(args);
  });
});

describe("hasDetails", () => {
  const closed = { toolCallId: "call", toolName: "cortex-read", args: {} };

  it("has nothing to open for a finished call a reader knows by name only", () => {
    expect(hasDetails({ ...closed, status: "completed" })).toBe(false);
    expect(
      hasDetails({
        ...closed,
        toolName: "execute-tool",
        args: { toolName: "cortex-read" },
        status: "completed",
      }),
    ).toBe(false);
  });

  it("opens whatever was asked, answered or still runs", () => {
    expect(hasDetails(closed)).toBe(true);
    for (const part of [
      { args: { path: "/memories" } },
      { result: { nodes: [] } },
      { waitingForConfirmation: true },
    ]) {
      expect(hasDetails({ ...closed, status: "completed", ...part })).toBe(true);
    }
  });
});
