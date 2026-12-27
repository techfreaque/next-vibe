"use client";

import { type JSX, useEffect, useMemo, useState } from "react";

import { pathSegmentsToToolName } from "../core/core-utils/path";
import type { NavigationStackEntry } from "../core/definition/endpoint";
import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import { Methods } from "../core/definition/enums";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { useObserveAdminRecordCompany } from "../unified-ui/_shared/admin-record-company";
import { resolveEndpoint } from "../unified-ui/hooks/resolve-endpoint";
import { useEndpoint } from "../unified-ui/hooks/use-endpoint";
import { hasFixedRecordCompany } from "./erp-company-scope";

type Props = {
  edit: CreateApiEndpointAny;
  urlPathParams: NavigationStackEntry["params"]["urlPathParams"];
  logger: EndpointLogger;
  user: JwtPayloadType;
  canOpen: (endpoint: CreateApiEndpointAny) => boolean;
};

async function findRecordRead(
  edit: CreateApiEndpointAny,
): Promise<CreateApiEndpointAny | null> {
  // Edits share the record path or put an action directly below the record ID.
  const paths = [edit.path];
  if (edit.path.at(-2)?.startsWith("[") && !edit.path.at(-1)?.startsWith("[")) {
    const record = edit.path.slice(0, -1);
    paths.push([...record, "get"], record);
  }
  for (const path of paths) {
    const read = await resolveEndpoint(
      pathSegmentsToToolName(path, Methods.GET),
    );
    if (read?.method === Methods.GET && hasFixedRecordCompany(read)) {
      return read;
    }
  }
  return null;
}

function EditRecordCompanyRead({
  edit,
  endpoint,
  urlPathParams,
  logger,
  user,
}: Omit<Props, "canOpen"> & { endpoint: CreateApiEndpointAny }): null {
  const definition = useMemo(() => ({ GET: endpoint }), [endpoint]);
  const options = useMemo(() => ({ read: { urlPathParams } }), [urlPathParams]);
  const { read } = useEndpoint(definition, options, logger, user);
  useObserveAdminRecordCompany(
    edit,
    urlPathParams,
    !read?.isLoadingFresh && !read?.error && read?.response?.success
      ? read.response.data
      : undefined,
    endpoint,
  );
  return null;
}

/** Publishes fixed company scope even when the editor uses a custom form. */
export function EditRecordCompany({
  canOpen,
  ...props
}: Props): JSX.Element | null {
  const { edit } = props;
  const [read, setRead] = useState<CreateApiEndpointAny | null>(null);
  useEffect(() => {
    let active = true;
    void findRecordRead(edit)
      .catch(() => null)
      .then((endpoint) => {
        if (active) {
          setRead(endpoint);
        }
        return undefined;
      });
    return (): void => {
      active = false;
    };
  }, [edit]);
  return read && canOpen(read) ? (
    <EditRecordCompanyRead {...props} endpoint={read} />
  ) : null;
}
