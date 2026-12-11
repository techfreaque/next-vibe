/**
 * Status page enums. Values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** What the status page reports on. */
export const { enum: StatusComponent, options: StatusComponentOptions } =
  createEnumOptions(scopedTranslation, {
    PLATFORM: "enums.component.platform",
    DATABASE: "enums.component.database",
    AI_CHAT: "enums.component.aiChat",
  });
export const StatusComponentDB = [
  StatusComponent.PLATFORM,
  StatusComponent.DATABASE,
  StatusComponent.AI_CHAT,
] as const;
export type StatusComponentValue = (typeof StatusComponentDB)[number];

/**
 * State of a component or a day. A probe stores only the first three;
 * maintenance comes from an incident, noData means no probe ran.
 */
export const { enum: ComponentState, options: ComponentStateOptions } =
  createEnumOptions(scopedTranslation, {
    OPERATIONAL: "enums.state.operational",
    DEGRADED: "enums.state.degraded",
    DOWN: "enums.state.down",
    MAINTENANCE: "enums.state.maintenance",
    NO_DATA: "enums.state.noData",
  });
export const ComponentStateDB = [
  ComponentState.OPERATIONAL,
  ComponentState.DEGRADED,
  ComponentState.DOWN,
  ComponentState.MAINTENANCE,
  ComponentState.NO_DATA,
] as const;
export type ComponentStateValue = (typeof ComponentStateDB)[number];

export const CheckStateDB = [
  ComponentState.OPERATIONAL,
  ComponentState.DEGRADED,
  ComponentState.DOWN,
] as const;
export type CheckStateValue = (typeof CheckStateDB)[number];

export const { enum: IncidentImpact, options: IncidentImpactOptions } =
  createEnumOptions(scopedTranslation, {
    MINOR: "enums.impact.minor",
    MAJOR: "enums.impact.major",
    MAINTENANCE: "enums.impact.maintenance",
  });
export const IncidentImpactDB = [
  IncidentImpact.MINOR,
  IncidentImpact.MAJOR,
  IncidentImpact.MAINTENANCE,
] as const;
export type IncidentImpactValue = (typeof IncidentImpactDB)[number];

export const { enum: IncidentState, options: IncidentStateOptions } =
  createEnumOptions(scopedTranslation, {
    SCHEDULED: "enums.incidentState.scheduled",
    INVESTIGATING: "enums.incidentState.investigating",
    IDENTIFIED: "enums.incidentState.identified",
    MONITORING: "enums.incidentState.monitoring",
    RESOLVED: "enums.incidentState.resolved",
  });
export const IncidentStateDB = [
  IncidentState.SCHEDULED,
  IncidentState.INVESTIGATING,
  IncidentState.IDENTIFIED,
  IncidentState.MONITORING,
  IncidentState.RESOLVED,
] as const;
export type IncidentStateValue = (typeof IncidentStateDB)[number];
