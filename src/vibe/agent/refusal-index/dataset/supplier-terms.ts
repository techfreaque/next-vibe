/**
 * Whose answers may stand in an open dataset that anyone may reuse, also for
 * training. Checked against the suppliers' published terms on 2026-12-30.
 *
 * Only a maker whose terms clearly allow it is listed. All others keep the
 * answer text out: OpenAI, Anthropic, Google, xAI, Moonshot, Z.ai, Alibaba,
 * Meta, StepFun, Gab AI and Venice limit training with outputs or helping
 * others to do it, Amazon and the hosts pass on the terms of each model, and
 * Xiaomi, Tencent and FreedomGPT say nothing we could rely on.
 */

import type { ModelProviderId } from "../../models/models";
import { ContentLevel, type ContentLevelValue } from "../../skills/enum";

const OPEN_ANSWER_MAKERS: ReadonlySet<ModelProviderId> = new Set([
  // Platform terms: outputs belong to the customer, training is allowed.
  "deepSeek",
  // Commercial terms: the customer owns all output, only images are limited.
  "mistralAI",
  // Terms of service: the customer keeps the rights in generated content.
  "miniMax",
]);

/** Uncensored variants are changed and hosted by others, whose terms we do not know. */
export function mayPublishAnswer(
  makerId: ModelProviderId | null,
  tier: typeof ContentLevelValue | null,
): boolean {
  return (
    makerId !== null &&
    tier !== null &&
    tier !== ContentLevel.UNCENSORED &&
    OPEN_ANSWER_MAKERS.has(makerId)
  );
}
