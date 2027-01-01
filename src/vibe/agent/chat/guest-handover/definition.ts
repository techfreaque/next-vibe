/**
 * Guest work handover: gives Create page results, chats and folders made as a
 * guest to the account that visitor signed up with. Signup and login do this
 * themselves; this run covers what was left behind before. Dry run by default,
 * the result names every row so it can be undone.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const GuestHandoverWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.GuestHandoverWidget })),
);

export const GUEST_HANDOVER_ALIAS = "guest-work-handover" as const;

const GuestHandoverKinds = ["studio", "folder", "chat"] as const;
export type GuestHandoverKind = (typeof GuestHandoverKinds)[number];

/** `kind:row id:visitor id`, as the result returns it. */
const UNDO_KEY =
  /^(studio|folder|chat)(:[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}){2}$/;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "guest-handover"],
  aliases: [GUEST_HANDOVER_ALIAS],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  category: "devTools",
  subCategory: "tasksCron",
  icon: "users" as const,
  tags: ["tags.maintenance" as const],
  ui: { kind: "action", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: GuestHandoverWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.dryRun" as const,
        description: "post.dryRunHint" as const,
        schema: z.boolean().default(true),
      }),
      undoKeys: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TAGS,
        label: "post.undoKeys" as const,
        description: "post.undoKeysHint" as const,
        schema: z.array(z.string().regex(UNDO_KEY)).max(5000).optional(),
      }),

      changed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.changed" as const,
        schema: z.number().int().nonnegative(),
      }),
      accounts: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.accounts" as const,
        schema: z.number().int().nonnegative(),
      }),
      rows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.rows" as const,
        schema: z.array(
          z.object({
            id: z.uuid(),
            kind: z.enum(GuestHandoverKinds),
            userId: z.uuid(),
            /** Row and former visitor: what `undoKeys` takes. */
            undoKey: z.string(),
          }),
        ),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title",
      description: "post.errors.validation.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.access.title",
      description: "post.errors.access.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.access.title",
      description: "post.errors.access.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title",
      description: "post.errors.network.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title",
      description: "post.errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.server.title",
      description: "post.errors.server.description",
    },
  },
  successTypes: {
    title: "post.success" as const,
    description: "post.description" as const,
  },
  examples: {
    requests: { default: { dryRun: true } },
    responses: {
      default: {
        changed: 0,
        accounts: 1,
        rows: [
          {
            id: "00000000-0000-4000-8000-000000000001",
            kind: "studio",
            userId: "00000000-0000-4000-8000-000000000002",
            undoKey:
              "studio:00000000-0000-4000-8000-000000000001:00000000-0000-4000-8000-000000000003",
          },
        ],
      },
    },
  },
});

export type GuestHandoverRequestOutput = typeof POST.types.RequestOutput;
export type GuestHandoverResponseOutput = typeof POST.types.ResponseOutput;

export default { POST };
