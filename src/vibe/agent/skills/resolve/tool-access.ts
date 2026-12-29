import { getPreferredName } from "next-vibe/core/core-utils/path";

import type { SkillToolConfigItem } from "../constants";

/**
 * Whether a skill's own tool list lets the model call `toolId`. No list means
 * no restriction. The skill page uses it so it names an image, music or video
 * model only for skills that can run one (T-148: a user was told the fan
 * fiction skill draws because its page listed an image model it could not use).
 */
export function skillListAllowsTool(
  availableTools:
    | readonly Pick<SkillToolConfigItem, "toolId">[]
    | null
    | undefined,
  toolId: string,
): boolean {
  if (!availableTools) {
    return true;
  }
  const wanted = getPreferredName(toolId);
  return availableTools.some(
    (item) => getPreferredName(item.toolId) === wanted,
  );
}
