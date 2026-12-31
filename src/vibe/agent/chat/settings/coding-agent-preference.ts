import { z } from "zod";

import { nativeRunOptionsSchema } from "../../ai-stream/providers/native-agent/options/schema";

/**
 * Who does the coding work: one model or one saved favorite, with the folder,
 * access and effort chosen for it.
 */
const codingAgentChoiceSchema = z
  .object({
    /** A plain string, so that a saved model that was withdrawn stays readable. */
    model: z.string().min(1).optional(),
    favoriteId: z.string().min(1).optional(),
    ...nativeRunOptionsSchema.pick({ cwd: true, sandbox: true, effort: true })
      .shape,
  })
  .strict()
  .refine(({ model, favoriteId }) => !model !== !favoriteId);
export type CodingAgentChoice = z.infer<typeof codingAgentChoiceSchema>;

export const codingAgentPreferenceSchema = z.union([
  z.enum(["claude-code", "open-code", "next-vibe-coder"]),
  z.templateLiteral(["favorite:", z.string().min(1)]),
  codingAgentChoiceSchema,
]);
export type CodingAgentPreference = z.infer<typeof codingAgentPreferenceSchema>;

/** What a saved value asks for. Empty: the Vibe Coder skill decides. */
export function readCodingAgentPreference(
  preference: CodingAgentPreference | null | undefined,
): Partial<CodingAgentChoice> & { provider?: "claude-code" | "open-code" } {
  if (!preference || preference === "next-vibe-coder") {
    return {};
  }
  if (typeof preference === "object") {
    return preference;
  }
  return preference === "claude-code" || preference === "open-code"
    ? { provider: preference }
    : { favoriteId: preference.slice("favorite:".length) };
}
