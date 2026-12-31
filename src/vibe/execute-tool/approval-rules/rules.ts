import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "next-vibe/identity/roles/enum";

import { getPreferredName } from "../../core/core-utils/path";
import type { WidgetData } from "../../core/utils/json";
import { APPROVAL_RULES_SAVE_ALIAS } from "./constants";

/** Whose chats and agents a rule can be limited to. */
export const RULE_ROLES = [
  UserPermissionRole.PUBLIC,
  UserPermissionRole.CUSTOMER,
  UserPermissionRole.PARTNER_EMPLOYEE,
  UserPermissionRole.PARTNER_ADMIN,
  UserPermissionRole.ADMIN,
] as const;

type Role = typeof UserPermissionRoleValue;
export type ApprovalRoles = readonly Role[];

/** Preferred tool name to the roles it asks for. No role means everybody. */
export type ApprovalRules = ReadonlyMap<string, ApprovalRoles>;

/** Fields in which one tool names another that runs later or inside it. */
const TOOL_NAME_FIELDS: ReadonlySet<string> = new Set([
  "routeId",
  "endpointPath",
  "toolName",
]);

function* namedTools(value: WidgetData): Generator<string> {
  if (Array.isArray(value)) {
    for (const item of value) {
      yield* namedTools(item);
    }
  } else if (value && typeof value === "object" && !(value instanceof Date)) {
    for (const [field, item] of Object.entries(value)) {
      if (typeof item === "string" && TOOL_NAME_FIELDS.has(field)) {
        yield item;
      } else {
        yield* namedTools(item);
      }
    }
  }
}

/**
 * The tool that makes this call wait for a person, or null. A schedule or a
 * run that would start such a tool later waits too, and so does loosening the
 * rules themselves.
 */
export function toolThatAsks(
  rules: ApprovalRules,
  call: {
    toolName: string;
    input: Record<string, WidgetData>;
    roles: ApprovalRoles;
    /** A call that only reads starts nothing, whatever tool it names. */
    readsOnly: boolean;
  },
): string | null {
  if (rules.size === 0) {
    return null;
  }
  const own = getPreferredName(call.toolName);
  if (own === APPROVAL_RULES_SAVE_ALIAS) {
    return own;
  }
  const started = call.readsOnly ? [] : namedTools(call.input);
  for (const name of [call.toolName, ...started]) {
    const tool = getPreferredName(name);
    const roles = rules.get(tool);
    if (
      roles &&
      (roles.length === 0 || call.roles.some((role) => roles.includes(role)))
    ) {
      return tool;
    }
  }
  return null;
}
