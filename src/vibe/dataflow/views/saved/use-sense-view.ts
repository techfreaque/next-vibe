"use client";

import { storage } from "next-vibe/ui/lib/storage";
import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEffect, useRef, useState } from "react";

import {
  type SenseView,
  senseViewSchema,
  storedSenseViewSchema,
} from "./schema";

export type { SenseView } from "./schema";

interface SenseViewScope {
  instanceId?: string;
  companyId?: string;
}

export function useSenseView(
  reportId: string,
  scope?: SenseViewScope,
): {
  saved: SenseView | undefined;
  loaded: boolean;
  save: (view: SenseView) => boolean;
  reset: () => void;
} {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const key = user.isPublic
    ? undefined
    : `sense.view.${encodeURIComponent(JSON.stringify([user.id, scope?.instanceId ?? null, scope?.companyId ?? null, reportId]))}`;
  const [record, setRecord] = useState<{
    key: string;
    view: SenseView | undefined;
  }>();
  const writes = useRef(Promise.resolve());
  const version = useRef(0);

  useEffect(() => {
    if (!key) {
      return undefined;
    }
    const before = version.current;
    const request = new AbortController();
    const load = async (): Promise<void> => {
      await writes.current;
      const raw = await storage.getItem(key, logger);
      if (request.signal.aborted || before !== version.current) {
        return;
      }
      try {
        const parsed = storedSenseViewSchema.safeParse(
          raw ? JSON.parse(raw) : null,
        );
        setRecord({ key, view: parsed.success ? parsed.data.view : undefined });
      } catch {
        setRecord({ key, view: undefined });
      }
    };
    void load();
    return (): void => request.abort();
  }, [key, logger]);

  return {
    saved: record?.key === key ? record?.view : undefined,
    loaded: key === undefined || record?.key === key,
    save: (view) => {
      // The persisted query contains presentation settings only. Page and
      // export are transient, and free-text searches can contain private data.
      const table = view.table
        ? { columns: view.table.columns, sort: view.table.sort }
        : undefined;
      const parsed = senseViewSchema.safeParse({ ...view, table });
      if (!key || !parsed.success) {
        return false;
      }
      version.current++;
      setRecord({ key, view: parsed.data });
      writes.current = writes.current.then(() =>
        storage.setItem(
          key,
          JSON.stringify({ version: 1, view: parsed.data }),
          logger,
        ),
      );
      return true;
    },
    reset: () => {
      if (!key) {
        return;
      }
      version.current++;
      setRecord({ key, view: undefined });
      writes.current = writes.current.then(() =>
        storage.removeItem(key, logger),
      );
    },
  };
}
