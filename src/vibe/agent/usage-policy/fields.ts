import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import {
  pacingOverrideSchema,
  policyDenialReasons,
  policySourceSchema,
  sourcePacingSchema,
} from "./pacing";

export const usagePolicyRoles = [UserRole.ADMIN, UserRole.MCP_VISIBLE] as const;

/** A model reads text from outsiders: only a person changes who may spend which quota. */
export const usagePolicyChangeRoles = [
  ...usagePolicyRoles,
  UserRole.AI_TOOL_OFF,
] as const;

export const policySourceOptions = [
  {
    value: "claude-code",
    label: "sources.claude-code",
  },
  {
    value: "codex",
    label: "sources.codex",
  },
  {
    value: "antigravity-google",
    label: "sources.antigravity-google",
  },
  {
    value: "antigravity-claude",
    label: "sources.antigravity-claude",
  },
] as const;

export const overrideActionSchema = z.enum([
  "free-today",
  "burn-until-reset",
  "pause",
  "clear",
]);
export type OverrideAction = z.infer<typeof overrideActionSchema>;

export const overrideActionOptions = [
  {
    value: "free-today",
    label: "overrideModes.free-today",
  },
  {
    value: "burn-until-reset",
    label: "overrideModes.burn-until-reset",
  },
  {
    value: "pause",
    label: "overrideModes.pause",
  },
  {
    value: "clear",
    label: "overrideModes.clear",
  },
] as const;

export const policyDenialReasonSchema = z.enum(policyDenialReasons);

export const evaluatedWindowSnapshotSchema = z.object({
  usedPercent: z.number().min(0).max(100),
  targetPercent: z.number().min(0).max(100).nullable(),
  reservePercent: z.number().min(0).max(100),
  resetsAt: z.string().nullable(),
  autonomousCeilingPercent: z.number().min(0).max(100).nullable(),
  reason: policyDenialReasonSchema.nullable(),
});

export const sourcePolicyEntrySchema = z.object({
  source: policySourceSchema,
  isSubscription: z.boolean(),
  pacing: sourcePacingSchema,
  override: pacingOverrideSchema.nullable(),
  effectiveReservePercent: z.number().min(0).max(100),
  reason: policyDenialReasonSchema.nullable(),
  eligibleAutonomous: z.boolean(),
  eligibleOwnerInteractive: z.boolean(),
  capturedAt: z.string().nullable(),
  weekly: evaluatedWindowSnapshotSchema.nullable(),
  fiveHour: evaluatedWindowSnapshotSchema.nullable(),
  updatedAt: z.string().nullable(),
});
export type SourcePolicyEntry = z.infer<typeof sourcePolicyEntrySchema>;

export const userSourceGrantSchema = z.object({
  userId: z.string().uuid(),
  source: policySourceSchema,
  allowed: z.boolean(),
  weeklyValueBudgetUsd: z.number().positive().nullable(),
  updatedAt: z.string(),
});
export type UserSourceGrantOutput = z.infer<typeof userSourceGrantSchema>;

export const usagePolicyErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title",
    description: "errors.unauthorized.description",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.internal.title",
    description: "errors.internal.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title",
    description: "errors.forbidden.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title",
    description: "errors.notFound.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title",
    description: "errors.unknown.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved.title",
    description: "errors.unsaved.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title",
    description: "errors.conflict.description",
  },
} as const;
