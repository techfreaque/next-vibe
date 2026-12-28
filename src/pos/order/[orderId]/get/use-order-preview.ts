"use client";

import {
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";
import { z } from "zod";

import definition from "./definition";

export function useOrderPreview(orderId: string | undefined): {
  order: (typeof definition.GET.types.ResponseOutput)["result"] | undefined;
  error: string | undefined;
  loading: boolean;
} {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const interactive = useWidgetIsInteractive();
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { orderId: orderId ?? "" },
        queryOptions: {
          enabled: interactive && z.uuid().safeParse(orderId).success,
          staleTime: 0,
        },
      },
    }),
    [orderId, interactive],
  );
  const read = useEndpoint(definition, options, logger, user).read;
  const order = read?.data?.result;
  return {
    order: !read?.isFetching && order?.id === orderId ? order : undefined,
    error: read?.isFetching ? undefined : read?.error?.message,
    loading: read?.isFetching ?? false,
  };
}
