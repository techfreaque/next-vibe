import { describe, expect, it } from "bun:test";

import browserClickDefinition from "next-vibe/agent/browser/click/definition";
import cortexReadDefinition from "next-vibe/agent/cortex/read/definition";
import awaitTaskDefinition from "next-vibe/execute-tool/await-task/definition";
import executeToolDefinition from "next-vibe/execute-tool/definition";

import { unwrapDirectToolResult } from "./tool-call-result";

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
