"use client";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useState } from "react";

import read from "../read/definition";

export function useMarkNotificationRead(): {
  markRead: (data: typeof read.POST.types.RequestInput) => Promise<boolean>;
  pending: boolean;
  error: string | undefined;
} {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const markRead = async (
    data: typeof read.POST.types.RequestInput,
  ): Promise<boolean> => {
    if (pending) {
      return false;
    }
    setPending(true);
    setError(undefined);
    try {
      const result = await apiClient.mutate(
        read.POST,
        logger,
        user,
        data,
        undefined,
        locale,
      );
      if (!result.success) {
        setError(result.message);
      }
      return result.success;
    } finally {
      setPending(false);
    }
  };

  return { markRead, pending, error };
}
