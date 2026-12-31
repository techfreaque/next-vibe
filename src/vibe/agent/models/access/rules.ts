import {
  UserPermissionRole,
  type UserPermissionRoleValue,
} from "next-vibe/identity/roles/enum";

/** What an installation can preset for people who chose no model. */
export const DEFAULT_MODEL_KINDS = [
  "chat",
  "image",
  "video",
  "music",
  "voice",
  "transcription",
] as const;
export type DefaultModelKind = (typeof DEFAULT_MODEL_KINDS)[number];

/** Every job a model can be approved for, in the order people look for them. */
export const APPROVAL_KINDS = [
  ...DEFAULT_MODEL_KINDS,
  "sound",
  "enlarge",
  "search",
] as const;
export type ApprovalKind = (typeof APPROVAL_KINDS)[number];

/** Who a model can be limited to. */
export const APPROVAL_ROLES = [
  UserPermissionRole.PUBLIC,
  UserPermissionRole.CUSTOMER,
  UserPermissionRole.PARTNER_EMPLOYEE,
  UserPermissionRole.PARTNER_ADMIN,
  UserPermissionRole.ADMIN,
] as const;

type Role = typeof UserPermissionRoleValue;

/** Model id to the roles that may use it. No role means everybody. */
export type ApprovedModels = Readonly<Record<string, readonly Role[]>>;

/** A model on a server the installation runs or rents itself. */
export interface OwnModel {
  /** The catalog id it holds (`own-model-1`). */
  place: string;
  /** What the server calls it. */
  remoteId: string;
  name: string;
  serverName: string;
  contextWindow: number;
  readsImages: boolean;
  usesTools: boolean;
  /** USD per million tokens, 0 when the installation entered none. */
  inputCost: number;
  outputCost: number;
  /** The server or the model is gone: old chats still show its name. */
  removed: boolean;
}

/** The model decisions of one installation, the same on server and client. */
export interface InstallationModels {
  /** Null: every model that runs here is approved. */
  approved: ApprovedModels | null;
  defaults: Readonly<Partial<Record<DefaultModelKind, string>>>;
  own: readonly OwnModel[];
}

export const NO_INSTALLATION_MODELS: InstallationModels = {
  approved: null,
  defaults: {},
  own: [],
};

interface ModelUser {
  isPublic: boolean;
  roles: readonly Role[];
}

/**
 * Whether an administrator approved a model. Without a user the question is
 * whether anybody may use it. Administrators follow the same list.
 */
export function isModelApproved(
  modelId: string,
  installation: InstallationModels | undefined,
  user?: ModelUser,
): boolean {
  const approved = installation?.approved;
  if (!approved) {
    return true;
  }
  if (!Object.hasOwn(approved, modelId)) {
    return false;
  }
  const roles = approved[modelId];
  return (
    roles.length === 0 ||
    user === undefined ||
    user.roles.some((role) => roles.includes(role))
  );
}

/** Approved without a role limit, so any person can start with it. */
export function isApprovedForEverybody(
  modelId: string,
  approved: ApprovedModels | null,
): boolean {
  return (
    approved === null ||
    (Object.hasOwn(approved, modelId) && approved[modelId].length === 0)
  );
}
