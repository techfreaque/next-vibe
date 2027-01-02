"use client";

import { useEffect, useState } from "react";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { ResourceBulkEdit } from "../../../core/definition/resource-view";
import { permissionsRegistry } from "../../../core/permissions/registry";
import { parseError } from "../../../core/utils/parse-error";
import {
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "../../_shared/use-widget-context";
import { resolveEndpoint } from "../../hooks/resolve-endpoint";

/**
 * The bulk edit target of a list (`view.bulkEdit`), once loaded and only
 * when the viewer may call it.
 */
export function useBulkEditEndpoint(
  spec: ResourceBulkEdit | undefined,
): CreateApiEndpointAny | undefined {
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  const key = spec ? [...spec.path, spec.method].join("/") : undefined;
  const [loaded, setLoaded] = useState<{
    key: string;
    endpoint: CreateApiEndpointAny | null;
  }>();
  useEffect(() => {
    if (!key) {
      return undefined;
    }
    let active = true;
    void resolveEndpoint(key, user)
      .then((endpoint) => {
        if (active) {
          setLoaded({ key, endpoint });
        }
        return undefined;
      })
      .catch((error) => {
        logger.error(
          "Failed to load the bulk edit endpoint",
          parseError(error),
        );
      });
    return (): void => {
      active = false;
    };
  }, [key, logger, user]);
  const endpoint = loaded?.key === key ? loaded?.endpoint : undefined;
  return endpoint &&
    permissionsRegistry.validateEndpointAccess(endpoint, user, platform).allowed
    ? endpoint
    : undefined;
}
