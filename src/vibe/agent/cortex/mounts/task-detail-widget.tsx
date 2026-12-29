/**
 * Task Detail Widget - domain enrichment for /tasks/ paths
 *
 * Renders the actual cron task view using EndpointsPage.
 */

"use client";

import cronTaskDefinitions from "next-vibe/tasks/cron/[id]/definition";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { useMemo } from "react";

interface TaskDetailWidgetProps {
  path: string;
  label: string;
  mountLabel: string;
}

function extractTaskId(path: string): string | null {
  const segments = path.split("/").filter(Boolean);
  // /tasks/<taskId>.md
  if (segments.length < 2) {
    return null;
  }
  return segments[1].replace(/\.md$/, "") || null;
}

export function TaskDetailWidget({
  path,
}: TaskDetailWidgetProps): React.JSX.Element | null {
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();

  const id = useMemo(() => extractTaskId(path), [path]);

  // Who may not ask would wait for an answer forever.
  const allowed: readonly string[] = cronTaskDefinitions.GET.allowedRoles;
  if (!id || !user.roles.some((role) => allowed.includes(role))) {
    return null;
  }

  return (
    <EndpointsPage
      logger={logger}
      endpoint={cronTaskDefinitions}
      locale={locale}
      user={user}
      platform={platform}
      endpointOptions={{
        read: {
          urlPathParams: { id },
        },
        create: {
          urlPathParams: { id },
        },
        delete: {
          urlPathParams: { id },
        },
      }}
    />
  );
}
