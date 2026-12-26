import { expect, it, jest } from "bun:test";

import {
  changedResponseFields,
  recordRenderLoopWidgetContext,
  renderLoopMetadata,
} from "./render-loop-monitor";

it("includes repeated widget context publications only on update-depth errors", () => {
  recordRenderLoopWidgetContext("test/GET", "endpointMutations,navigation");
  recordRenderLoopWidgetContext("test/GET", "endpointMutations,navigation");

  expect(renderLoopMetadata("Minified React error #185")).toMatchObject({
    renderLoopWidgetContext: {
      endpoint: "test/GET",
      changed: "endpointMutations,navigation",
      repeated: 2,
    },
  });
  expect(renderLoopMetadata("Unrelated render failure")).toEqual({});
});

it("keeps interleaved context publications within the burst window", () => {
  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(10_000));
    recordRenderLoopWidgetContext("loop/GET", "response");
    jest.advanceTimersByTime(900);
    recordRenderLoopWidgetContext("loop/GET", "navigation");
    recordRenderLoopWidgetContext("unrelated/GET", "user");
    recordRenderLoopWidgetContext("loop/GET", "endpointMutations");
    jest.advanceTimersByTime(200);
    recordRenderLoopWidgetContext("latest/GET", "form");

    expect(renderLoopMetadata("Minified React error #185")).toMatchObject({
      renderLoopWidgetContext: {
        endpoint: "loop/GET",
        changed: "endpointMutations,navigation",
        repeated: 2,
        ageMs: 200,
      },
    });
    jest.advanceTimersByTime(1_001);
    expect(renderLoopMetadata("Minified React error #185")).not.toHaveProperty(
      "renderLoopWidgetContext",
    );
  } finally {
    jest.useRealTimers();
  }
});

it("names what a looping response keeps replacing without its values", () => {
  const row = { id: "a", content: "private words", metadata: null };
  expect(
    changedResponseFields(
      { messages: [row], streaming: false },
      { messages: [{ ...row, content: "other words" }, row], streaming: false },
    ),
  ).toEqual(["messages[2 rows: content 1->2]"]);
  expect(changedResponseFields({ total: 1 }, { total: 1 })).toEqual([
    "same-values",
  ]);

  jest.useFakeTimers();
  try {
    jest.setSystemTime(new Date(50_000));
    let compared = 0;
    for (let i = 0; i < 12; i++) {
      recordRenderLoopWidgetContext("burst/GET", "response", () => {
        compared++;
        return ["messages[1 rows: metadata]"];
      });
    }
    // Normal publications are not compared, only a burst is.
    expect(compared).toBe(4);
    expect(renderLoopMetadata("Minified React error #185")).toMatchObject({
      renderLoopWidgetContext: {
        endpoint: "burst/GET",
        responseFields: ["messages[1 rows: metadata]"],
      },
    });
  } finally {
    jest.useRealTimers();
  }
});
