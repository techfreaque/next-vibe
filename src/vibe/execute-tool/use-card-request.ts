/**
 * The request of a call that waits for approval: what its form starts with,
 * what it hands over, and what the tool makes of that.
 */

"use client";

import { useMemo } from "react";

import type { CreateApiEndpointAny } from "../core/definition/endpoint-base";
import { useInstanceToolInput } from "../help-tool/hooks";
import type { JwtPayloadType } from "../identity/auth/types";
import { filterUserPermissionRoles } from "../identity/roles/enum";
import type { EndpointLogger } from "../logger/types";
import { generateInputSchema } from "../platforms/ai/tool-input-schema";
import { requestFormValues } from "../unified-ui/_shared/request-form-values";
import {
  readResourceRecord,
  type ResourceRecord,
} from "../unified-ui/templates/collection/projection";
import { readCallInput, withToolDefaults } from "./call-input";
import {
  type CallThatRuns,
  callThatRuns,
  cardRequest,
  describedInput,
} from "./card-request";

/** What to say about a value the form or the tool cannot read. */
export type ValueNotice = "refused" | "unchecked";

export interface CardRequest {
  /** What the form starts with. */
  initial: ResourceRecord;
  /** What the call asks for, read like its tool reads it. */
  sent: ResourceRecord;
  /** Names of the sent values the form or the tool cannot read. */
  unread: readonly string[];
  /** Nothing is said while the instance that runs the tool is still asked. */
  noticeOf: (name: string) => ValueNotice | undefined;
  /** The whole request a form with these values stands for. */
  read: (current: ResourceRecord) => ResourceRecord;
  /** That request as its tool runs it. */
  run: (request: ResourceRecord) => CallThatRuns;
}

const NO_VALUES: ResourceRecord = {};
const NO_NAMES: readonly string[] = [];

export function useCardRequest({
  definition,
  args,
  target,
  waiting,
  user,
  logger,
}: {
  /** The definition the form is drawn from. */
  definition: CreateApiEndpointAny | null;
  args: ResourceRecord | undefined;
  target: { toolName: string; instanceId?: string | undefined };
  waiting: boolean;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): CardRequest {
  const { toolName, instanceId } = target;
  const described = useInstanceToolInput(
    waiting && instanceId !== undefined ? { toolName, instanceId } : undefined,
    user,
    logger,
  );
  const ownCard = useMemo(() => {
    if (!definition || !args) {
      return {
        initial: NO_VALUES,
        sent: NO_VALUES,
        unread: NO_NAMES,
        fields: undefined,
      };
    }
    const { values, unread } = readCallInput(definition.formSchema, args);
    const fields = new Set(
      Object.keys(
        generateInputSchema(definition, filterUserPermissionRoles(user.roles))
          .shape,
      ),
    );
    return {
      // Another version of the tool may fill in something else.
      initial:
        readResourceRecord(
          requestFormValues(
            definition.formSchema,
            waiting && instanceId === undefined
              ? withToolDefaults(definition.formSchema, values, fields)
              : values,
          ),
        ) ?? NO_VALUES,
      sent: values,
      unread,
      fields,
    };
  }, [definition, args, waiting, instanceId, user.roles]);
  const describedSchema = useMemo(
    () => describedInput(described.parameters),
    [described.parameters],
  );

  const { initial, sent, unread, fields } = ownCard;
  const refused =
    instanceId === undefined
      ? unread
      : describedSchema
        ? readCallInput(describedSchema, sent).unread
        : NO_NAMES;
  const schema =
    instanceId === undefined ? definition?.formSchema : describedSchema;
  return {
    initial,
    sent,
    unread: [...new Set([...unread, ...refused])],
    noticeOf: (name) =>
      refused.includes(name)
        ? "refused"
        : instanceId === undefined || describedSchema || described.isLoading
          ? undefined
          : "unchecked",
    read: (current) => cardRequest({ current, initial, sent, unread }),
    run: (request) =>
      schema
        ? callThatRuns(
            schema,
            request,
            instanceId === undefined ? fields : undefined,
          )
        : { values: request, filled: [] },
  };
}
