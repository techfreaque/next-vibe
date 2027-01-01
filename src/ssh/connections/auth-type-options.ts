"use client";

import {
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useMemo } from "react";

import { SshAuthType, type SshAuthTypeDB, SshAuthTypeOptions } from "../enum";
import connections from "./list/definition";

/**
 * The ways to connect that the server accepts. Whether it gives access to its
 * own computer shows in the list, which has an entry for it only then.
 * `current` stays in the choice, so that a saved entry shows its type.
 */
export function useAuthTypeOptions(
  current: (typeof SshAuthTypeDB)[number] | undefined,
): typeof SshAuthTypeOptions {
  const { read } = useEndpoint(
    connections,
    undefined,
    useWidgetLogger(),
    useWidgetUser(),
  );
  const isLocalOffered =
    current === SshAuthType.LOCAL ||
    read?.data?.connections.some(
      ({ connectionType }) => connectionType === "local",
    );
  return useMemo(
    () =>
      isLocalOffered
        ? SshAuthTypeOptions
        : SshAuthTypeOptions.filter(({ value }) => value !== SshAuthType.LOCAL),
    [isLocalOffered],
  );
}
