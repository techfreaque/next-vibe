/**
 * Skill Detail Widget - domain enrichment for /skills/ paths
 *
 * Renders the actual skill view widget using EndpointsPage,
 * so the full skill detail appears below the Cortex file content.
 */

"use client";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { useMemo } from "react";

import skillDefinitions from "../../skills/[id]/definition";

interface SkillDetailWidgetProps {
  path: string;
  label: string;
  mountLabel: string;
}

/**
 * Extract the skill id from a cortex path like:
 *   /skills/my-skill-slug.md          → "my-skill-slug"
 *   /skills/my-skill__fast.md         → "my-skill__fast" (merged skill id)
 *   /skills/abc123-uuid.md            → "abc123-uuid"
 *   /skills/default/thea__cheap.md    → "thea__cheap" (built-in skill file)
 * Legacy "<slug>-<variantId>" names pass through; GET /skills/[id] resolves them.
 * Returns null if the path doesn't contain a valid skill segment.
 */
function extractSkillId(path: string): string | null {
  const segments = path.split("/").filter(Boolean);
  // segments[0] = "skills", segments[1] = skillId/slug or the "default" folder
  const fileSegment =
    segments[1] === "default" && segments.length > 2
      ? segments[2]
      : segments[1];
  if (segments.length < 2 || !fileSegment) {
    return null;
  }
  return fileSegment.replace(/\.md$/, "") || null;
}

export function SkillDetailWidget({
  path,
}: SkillDetailWidgetProps): React.JSX.Element | null {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();

  const id = useMemo(() => extractSkillId(path), [path]);

  if (!id) {
    return null;
  }

  return (
    <EndpointsPage
      logger={logger}
      endpoint={skillDefinitions}
      locale={locale}
      user={user}
      platform={platform}
      endpointOptions={{
        read: {
          urlPathParams: { id },
        },
        update: {
          urlPathParams: { id },
        },
        delete: {
          urlPathParams: { id },
        },
      }}
    />
  );
}
