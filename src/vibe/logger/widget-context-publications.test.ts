import { expect, it } from "bun:test";

import {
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
