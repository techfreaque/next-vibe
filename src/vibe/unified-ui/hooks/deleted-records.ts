/**
 * Records this page deletes. The server announces the change while the screen
 * of the record is still open: that screen must not read it again.
 */

import type { WidgetData } from "../../core/utils/json";
import {
  endpointPathParamName,
  endpointPathParamText,
  readEndpointPathParam,
} from "./endpoint-path-params";

const deletedRecords = new Set<string>();

/** The address of one record, or undefined for a path that names none. */
export function recordAddress(
  path: readonly string[],
  params: Readonly<Record<string, WidgetData>> | undefined,
): string | undefined {
  let namesRecord = false;
  const segments: string[] = [];
  for (const segment of path) {
    const name = endpointPathParamName(segment);
    if (name === undefined) {
      segments.push(segment);
      continue;
    }
    const value = endpointPathParamText(readEndpointPathParam(params, name));
    if (value === undefined) {
      return undefined;
    }
    namesRecord = true;
    segments.push(encodeURIComponent(value));
  }
  return namesRecord ? segments.join("/") : undefined;
}

/** Call before the DELETE is sent: its announcement can beat its answer. */
export function markRecordDeleted(address: string | undefined): void {
  if (address !== undefined) {
    deletedRecords.add(address);
  }
}

/** The delete failed, or a screen opens a record with this address again. */
export function forgetRecordDeleted(address: string | undefined): void {
  if (address !== undefined) {
    deletedRecords.delete(address);
  }
}

export function isRecordDeleted(address: string | undefined): boolean {
  return address !== undefined && deletedRecords.has(address);
}
