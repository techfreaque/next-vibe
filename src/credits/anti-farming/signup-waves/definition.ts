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
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

const SignupWavesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SignupWavesWidget })),
);

const server = {
  title: "errors.server.title",
  description: "errors.server.description",
} as const;
const access = {
  title: "errors.access.title",
  description: "errors.access.description",
} as const;
const validation = {
  title: "errors.validation.title",
  description: "errors.validation.description",
} as const;

const count = z.number().int().nonnegative();

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["credits", "anti-farming", "signup-waves"],
  aliases: ["signup-waves"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "credits",
  subCategory: "Management",
  icon: "coins",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  fields: customWidgetObject({
    render: SignupWavesWidget,
    usage: { request: "data", response: true },
    children: {
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.dryRun.label",
        description: "fields.dryRun.description",
        schema: z.boolean().default(true),
      }),
      lookbackDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.lookbackDays.label",
        description: "fields.lookbackDays.description",
        schema: z.coerce.number().int().min(1).max(60).default(2),
      }),
      undo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.undo.label",
        description: "fields.undo.description",
        schema: z
          .string()
          .trim()
          .regex(/^wave:[a-z0-9:-]{1,80}$/)
          .optional(),
      }),
      dryRunResult: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.preview",
        schema: z.boolean(),
      }),
      waves: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.wave",
        schema: z.array(
          z.object({
            wave: z.string(),
            label: z.string(),
            accounts: count,
            inUse: count,
            alreadyShared: count,
            toPool: count,
          }),
        ),
      }),
      pooled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.pooled",
        schema: count,
      }),
      released: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.released",
        schema: count,
      }),
      undone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.undone",
        schema: count,
      }),
      submit: submitButton(scopedTranslation, {
        label: "submit",
        usage: { request: "data" },
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: validation,
    [EndpointErrorTypes.UNAUTHORIZED]: access,
    [EndpointErrorTypes.FORBIDDEN]: access,
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.CONFLICT]: server,
    [EndpointErrorTypes.SERVER_ERROR]: server,
    [EndpointErrorTypes.NETWORK_ERROR]: server,
    [EndpointErrorTypes.UNKNOWN_ERROR]: server,
    [EndpointErrorTypes.UNSAVED_CHANGES]: server,
  },
  successTypes: { title: "success.title", description: "success.description" },
  examples: {
    requests: {
      default: { dryRun: true, lookbackDays: 2 },
      undo: {
        dryRun: false,
        lookbackDays: 2,
        undo: "wave:2026-12-20:windows-chrome-141-2204ee",
      },
    },
    responses: {
      default: {
        dryRunResult: true,
        waves: [
          {
            wave: "wave:2026-12-20:windows-chrome-141-2204ee",
            label: "Chrome 141, windows, 2026-12-20",
            accounts: 40,
            inUse: 1,
            alreadyShared: 4,
            toPool: 35,
          },
        ],
        pooled: 35,
        released: 0,
        undone: 0,
      },
      undo: {
        dryRunResult: false,
        waves: [],
        pooled: 0,
        released: 0,
        undone: 35,
      },
    },
  },
});

export type SignupWavesRequest = typeof POST.types.RequestOutput;
export type SignupWavesResponse = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
