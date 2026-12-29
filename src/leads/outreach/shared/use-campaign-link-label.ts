"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";

import campaignLinks from "../../growth/links/definition";

export function useCampaignLinkLabel(
  id: string | null | undefined,
): string | undefined {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { read } = useEndpoint(
    { GET: campaignLinks.GET },
    {
      read: {
        initialState: { search: id ?? undefined },
        formOptions: { persistForm: false, autoSubmit: false },
        queryOptions: { enabled: Boolean(id) },
      },
    },
    logger,
    user,
  );
  return read?.data?.links.find((link) => link.id === id)?.name;
}
