import { z } from "zod";

import { createEndpoint } from "../../../core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "../../../core/definition/enums";
import { isDefaultAdminPassword } from "../../../identity/default-admin-password";
import { UserRole } from "../../../identity/roles/enum";
import { SETUP_STEPS } from "../../../identity/setup-state";
import { lazyWidget } from "../../../unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "../../../unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "../../../unified-ui/_shared/utils-i18n";
import { scopedTranslation } from "./i18n";

const SetupWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SetupWidget })),
);

const FirstAdminForm = lazyWidget(() =>
  import("./first-admin-form").then((m) => ({ default: m.FirstAdminForm })),
);

const unavailable = {
  title: "readOnly.title",
  description: "readOnly.body",
} as const;

export const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "env", "settings", "setup"],
  aliases: ["first-run-setup"],
  title: "welcome.title",
  titleShort: "welcome.start",
  description: "meta.description",
  icon: "settings",
  category: "devTools",
  subCategory: "settingsEnv",
  tags: ["welcome.start"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
  ] as const,
  fields: customWidgetObject({
    render: SetupWidget,
    usage: { response: true },
    children: {
      step: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "welcome.start",
        schema: z.enum(["installer", "welcome", "ownPassword", ...SETUP_STEPS]),
      }),
      writable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z
          .object({
            email: z.string(),
            hasKeys: z.boolean(),
            claudeCode: z.boolean(),
          })
          .nullable(),
      }),
    },
  }),
  successTypes: { title: "welcome.start", description: "meta.description" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: unavailable,
    [EndpointErrorTypes.UNAUTHORIZED]: unavailable,
    [EndpointErrorTypes.FORBIDDEN]: unavailable,
    [EndpointErrorTypes.NOT_FOUND]: unavailable,
    [EndpointErrorTypes.NETWORK_ERROR]: unavailable,
    [EndpointErrorTypes.SERVER_ERROR]: unavailable,
    [EndpointErrorTypes.UNKNOWN_ERROR]: unavailable,
    [EndpointErrorTypes.UNSAVED_CHANGES]: unavailable,
    [EndpointErrorTypes.CONFLICT]: unavailable,
  },
  examples: {
    responses: {
      default: {
        step: "installer",
        writable: true,
        summary: null,
      },
    },
  },
});

const refused = {
  title: "admin.title",
  description: "admin.errors.failed",
} as const;

const { POST: firstAdminPost } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "env", "settings", "setup"],
  aliases: ["create-first-admin"],
  title: "admin.title",
  titleShort: "admin.title",
  description: "admin.body",
  icon: "user",
  category: "devTools",
  subCategory: "settingsEnv",
  tags: ["welcome.start"],
  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.AI_TOOL_OFF,
  ] as const,
  fields: customWidgetObject({
    render: FirstAdminForm,
    usage: { request: "data", response: true } as const,
    children: {
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "admin.code",
        description: "admin.codeHint",
        columns: 12,
        schema: z.string().trim().min(1, { message: "admin.errors.code" }),
      }),
      email: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "admin.email",
        columns: 12,
        schema: z
          .string()
          .trim()
          .toLowerCase()
          .email({ message: "admin.errors.email" }),
      }),
      password: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.PASSWORD,
        label: "admin.password",
        columns: 12,
        schema: z
          .string()
          .min(8, { message: "admin.errors.passwordShort" })
          .refine((password) => !isDefaultAdminPassword(password), {
            message: "admin.errors.passwordDefault",
          }),
      }),
      confirmPassword: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.PASSWORD,
        label: "admin.confirm",
        columns: 12,
        schema: z.string().optional(),
      }),
      adminEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "admin.email",
        schema: z.string(),
      }),
      signedIn: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
    },
  }),
  successTypes: { title: "admin.created", description: "admin.created" },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: refused,
    [EndpointErrorTypes.UNAUTHORIZED]: refused,
    [EndpointErrorTypes.FORBIDDEN]: refused,
    [EndpointErrorTypes.NOT_FOUND]: refused,
    [EndpointErrorTypes.NETWORK_ERROR]: refused,
    [EndpointErrorTypes.SERVER_ERROR]: refused,
    [EndpointErrorTypes.UNKNOWN_ERROR]: refused,
    [EndpointErrorTypes.UNSAVED_CHANGES]: refused,
    [EndpointErrorTypes.CONFLICT]: refused,
  },
  examples: {
    requests: {
      default: {
        code: "7KQM-2XWR-9TCH",
        email: "admin@example.com",
        password: "a-long-password-of-your-own",
        confirmPassword: "a-long-password-of-your-own",
      },
    },
    responses: {
      default: { adminEmail: "admin@example.com", signedIn: true },
    },
  },
});

/** The command line may leave the repetition out, the form always sends it. */
const POST: typeof firstAdminPost = {
  ...firstAdminPost,
  formSchema: firstAdminPost.formSchema.refine(
    ({ password, confirmPassword }) => password === (confirmPassword ?? ""),
    { path: ["confirmPassword"], message: "admin.errors.mismatch" },
  ),
};

export type SetupGetResponseOutput = typeof GET.types.ResponseOutput;
export type FirstAdminRequestOutput = typeof POST.types.RequestOutput;
export type FirstAdminResponseOutput = typeof POST.types.ResponseOutput;

export { POST };
export default { GET, POST };
