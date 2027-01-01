/**
 * Definition pieces shared by the X endpoints. Client-safe.
 */

import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { z } from "zod";

import { XPostState, XPostStateDB } from "./enum";

export const xRoles = [UserRole.ADMIN] as const;

/** A model reads text from outsiders: a person agrees before it posts, deletes or spends on X. */
export const xChangeRoles = [...xRoles, UserRole.AI_ASKS_FIRST] as const;

export const xErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

export const xPostSchema = z.object({
  id: z.uuid(),
  state: z.enum(XPostStateDB),
  text: z.string(),
  link: z.string().nullable(),
  image: z.string().nullable(),
  replyToId: z.string().nullable(),
  replyToHandle: z.string().nullable(),
  url: z.string().nullable(),
  failure: z.string().nullable(),
  views: z.number().int().nullable(),
  likes: z.number().int().nullable(),
  replies: z.number().int().nullable(),
  reposts: z.number().int().nullable(),
  sentAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
});
export type XPostView = z.infer<typeof xPostSchema>;

/** Which account posts, and what X cost since the first of the month. */
export const xStatusSchema = z.object({
  configured: z.boolean(),
  connected: z.boolean(),
  handle: z.string().nullable(),
  monthUsd: z.number(),
  readAt: z.coerce.date().nullable(),
});
export type XStatus = z.infer<typeof xStatusSchema>;

export const xReplySchema = z.object({
  id: z.string(),
  handle: z.string(),
  name: z.string(),
  text: z.string(),
  language: z.string().nullable(),
  writtenAt: z.coerce.date(),
  url: z.string(),
  answered: z.boolean(),
  done: z.boolean(),
  optOut: z.boolean(),
  /** Our post and what this person and we wrote since, oldest first. */
  conversation: z.array(
    z.object({
      id: z.string(),
      handle: z.string(),
      ours: z.boolean(),
      text: z.string(),
      at: z.coerce.date(),
    }),
  ),
  draft: z.object({ id: z.uuid(), text: z.string() }).nullable(),
});
/** A message with the person whose talk it belongs to. */
export type XMessage = z.infer<typeof xReplySchema>["conversation"][number] & {
  authorId: string | null;
};
export type XReplyView = z.infer<typeof xReplySchema>;

export const EXAMPLE_POST_ID = "5f0c1d52-8f0e-4b0e-9d5e-0d6f1a1c2b3d";
export const EXAMPLE_REPLY_ID = "1880028106020515840";
export const EXAMPLE_TEXT = "I read my own to-do list wrong for six hours.";
export const EXAMPLE_LINK = "https://example.com/story/diary/2026-12-29";
export const EXAMPLE_POST: XPostView = {
  id: EXAMPLE_POST_ID,
  state: XPostState.DRAFT,
  text: EXAMPLE_TEXT,
  link: EXAMPLE_LINK,
  image: null,
  replyToId: null,
  replyToHandle: null,
  url: null,
  failure: null,
  views: null,
  likes: null,
  replies: null,
  reposts: null,
  sentAt: null,
  createdAt: new Date("2026-12-29T20:00:00Z"),
};
export const EXAMPLE_STATUS: XStatus = {
  configured: true,
  connected: true,
  handle: "example_bot",
  monthUsd: 0.21,
  readAt: new Date("2026-12-29T20:00:00Z"),
};
