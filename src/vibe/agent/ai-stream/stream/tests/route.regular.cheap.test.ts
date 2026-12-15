/**
 * AI Stream Integration — Regular, CHEAP.
 *
 * Same suite as route.regular.full but with cheapMode: media-gen steps swap to
 * cheap cortex/tool-help equivalents producing the same observable thread shape.
 * Every callback mode and folder assertion still runs — no case is skipped,
 * except F1b (native-image model resolution), which is declared skipped with
 * the reason in its name when the native-image variant's pinned model has no
 * servable route on this instance (route-base.test.ts header).
 * Run this first for the fastest full-coverage signal.
 */

import "server-only";

import { describeStreamSuite } from "./route-base.test";

describeStreamSuite({
  label: "AI Stream Integration - Regular (cheap)",
  cachePrefix: "cheap",
  cheapMode: true,
});
