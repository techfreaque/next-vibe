/**
 * The name of a record a call points to by its id, read from the list its
 * field picks from. Without a name the id stays.
 */

"use client";

import type { JSX } from "react";
import { useEffect, useState } from "react";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import type { JwtPayloadType } from "../identity/auth/types";
import type { EndpointLogger } from "../logger/types";
import { useEndpoint } from "../unified-ui/hooks/use-endpoint";
import {
  findRowById,
  pickedRowLabel,
} from "../unified-ui/widgets/form-fields/entity-picker-field/label";

interface RecordNameProps {
  id: string;
  labelField: string;
  user: JwtPayloadType;
  logger: EndpointLogger;
}

export function RecordName({
  listEndpoint,
  ...props
}: RecordNameProps & {
  listEndpoint: () => Promise<CreateApiEndpointAny>;
}): JSX.Element {
  const [list, setList] = useState<CreateApiEndpointAny>();
  useEffect(() => {
    let active = true;
    void listEndpoint().then((endpoint) => {
      if (active) {
        setList(endpoint);
      }
      return endpoint;
    });
    return (): void => {
      active = false;
    };
  }, [listEndpoint]);
  return list ? <ListedName list={list} {...props} /> : <>{props.id}</>;
}

function ListedName({
  list,
  id,
  labelField,
  user,
  logger,
}: RecordNameProps & { list: CreateApiEndpointAny }): JSX.Element {
  const answer = useEndpoint(
    { GET: list },
    { read: { initialState: { search: id } } },
    logger,
    user,
  );
  const row = findRowById(answer.read?.data ?? null, id);
  return <>{(row && pickedRowLabel(row, labelField)) ?? id}</>;
}
