/**
 * Users Create API Route Definition
 * Defines endpoints for creating new users
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  Countries,
  CountriesOptions,
  Languages,
  LanguagesOptions,
} from "next-vibe/core/i18n/core/config";
import {
  UserPermissionRole,
  UserPermissionRoleOptions,
  UserRole,
} from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { createFormErrorMap } from "next-vibe/unified-ui/hooks/form-error-map";
import { z } from "zod";

import { USERS_CREATE_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

const UserCreateContainer = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.UserCreateContainer })),
);

/**
 * Users Create Endpoint Definition
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["users", "create"],
  aliases: [USERS_CREATE_ALIAS] as const,
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF] as const,
  requestErrorMap: createFormErrorMap,

  title: "post.title" as const,
  titleShort: "post.titleShort",
  description: "post.description" as const,
  icon: "user-plus",
  category: "account",
  subCategory: "manageUsers",
  tags: ["tags.create" as const, "tags.admin" as const],

  fields: customWidgetObject({
    render: UserCreateContainer,
    usage: { request: "data", response: true } as const,
    children: {
      backButton: backButton(scopedTranslation, {
        usage: { response: true },
      }),
      // === ESSENTIAL USER INFORMATION ===
      basicInfo: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.form.title" as const,
        description: "post.form.description" as const,
        layoutType: LayoutType.GRID,
        columns: 2,
        usage: { request: "data" },
        children: {
          email: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.EMAIL,
            label: "post.email.label" as const,
            description: "post.email.description" as const,
            placeholder: "post.email.label" as const,
            columns: 12,
            schema: z
              .string()
              .trim()
              .min(1)
              .pipe(z.email())
              .transform((value) => value.toLowerCase()),
          }),
          password: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.PASSWORD,
            label: "post.password.label" as const,
            description: "post.password.description" as const,
            helpText: "post.password.description" as const,
            columns: 12,
            schema: z
              .string()
              .max(128)
              .superRefine((password, ctx) => {
                // Empty: the person gets a mail to set the password.
                if (password !== "" && password.length < 8) {
                  ctx.addIssue({
                    code: "too_small",
                    minimum: 8,
                    origin: "string",
                    inclusive: true,
                  });
                }
              })
              .optional(),
          }),
          privateName: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "post.privateName.label" as const,
            description: "post.privateName.description" as const,
            columns: 6,
            schema: z.string().trim().min(1).max(255),
          }),
          publicName: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.TEXT,
            label: "post.publicName.label" as const,
            description: "post.publicName.description" as const,
            columns: 6,
            schema: z.string().trim().min(1).max(255),
          }),

          country: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.SELECT,
            label: "post.country.label" as const,
            description: "post.country.description" as const,
            placeholder: "post.country.placeholder",
            options: CountriesOptions,
            columns: 6,
            schema: z.enum(Countries),
          }),

          language: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.SELECT,
            label: "post.language.label" as const,
            description: "post.language.description" as const,
            placeholder: "post.language.placeholder",
            options: LanguagesOptions,
            columns: 6,
            schema: z.enum(Languages),
          }),
        },
      }),

      // === ADMINISTRATIVE SETTINGS ===
      adminSettings: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.roles.label" as const,
        description: "post.roles.description" as const,
        layoutType: LayoutType.GRID,
        columns: 3,
        usage: { request: "data" },
        children: {
          roles: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.MULTISELECT,
            label: "post.roles.label" as const,
            description: "post.roles.description" as const,
            placeholder: "post.roles.placeholder",
            helpText: "post.roles.description" as const,
            columns: 12,
            options: UserPermissionRoleOptions,
            schema: z.array(z.enum(UserPermissionRole)).optional(),
          }),
          emailVerified: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.BOOLEAN,
            label: "post.emailVerified.label" as const,
            description: "post.emailVerified.description" as const,
            columns: 6,
            schema: z.boolean().optional(),
          }),
          isActive: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.BOOLEAN,
            label: "post.isActive.label" as const,
            description: "post.isActive.description" as const,
            columns: 6,
            schema: z.boolean().optional(),
          }),
          leadId: requestField(scopedTranslation, {
            type: WidgetType.FORM_FIELD,
            fieldType: FieldDataType.ENTITY_PICKER,
            listEndpoint: async () =>
              (await import("@/leads/list/definition")).default.GET,
            labelField: "email",
            label: "post.leadId.label" as const,
            description: "post.leadId.description" as const,
            helpText: "post.leadId.description" as const,
            columns: 6,
            schema: z.uuid().nullable().optional(),
          }),
        },
      }),

      // === RESPONSE FIELDS ===
      success: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.success.title" as const,
        description: "post.success.description" as const,
        layoutType: LayoutType.GRID,
        columns: 2,
        usage: { response: true },
        children: {
          created: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "post.success.created.content" as const,
            schema: z
              .boolean()
              .describe("Whether the user was successfully created"),
          }),
          message: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.success.message.content" as const,
            schema: z.string().describe("Human-readable success message"),
          }),
        },
      }),
      userInfo: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        title: "post.response.title" as const,
        description: "post.response.description" as const,
        layoutType: LayoutType.GRID,
        columns: 3,
        usage: { response: true },
        children: {
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.id.content" as const,
            schema: z.uuid().describe("Generated user ID"),
          }),
          email: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.email.content" as const,
            schema: z.email().describe("User's email address"),
          }),
          privateName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.privateName.content" as const,
            schema: z.string().describe("User's private name"),
          }),
          publicName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.publicName.content" as const,
            schema: z.string().describe("User's public name"),
          }),
          createdAt: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "post.response.createdAt.content" as const,
            schema: dateSchema.describe("When the user was created"),
          }),
        },
      }),
      responseId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.id.content" as const,
        schema: z.uuid(),
      }),
      responseLeadId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.leadId.content" as const,
        schema: z.uuid().nullable(),
      }),
      responseEmail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.email.content" as const,
        schema: z.email(),
      }),
      responsePrivateName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.privateName.content" as const,
        schema: z.string(),
      }),
      responsePublicName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.publicName.content" as const,
        schema: z.string(),
      }),
      responseEmailVerified: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.emailVerified.content" as const,
        schema: z.boolean(),
      }),
      responseIsActive: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.isActive.content" as const,
        schema: z.boolean(),
      }),
      responseStripeCustomerId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.stripeCustomerId.content" as const,
        schema: z.string().nullable(),
      }),
      responseUserRoles: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 2,
          usage: { response: true },
          children: {
            id: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.userRoles.id.content" as const,
              schema: z.uuid(),
            }),
            role: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.userRoles.role.content" as const,
              schema: z.enum(UserPermissionRole),
            }),
          },
        }),
      }),
      responseCreatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.createdAt.content" as const,
        schema: dateSchema,
      }),
      responseUpdatedAt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.updatedAt.content" as const,
        schema: dateSchema,
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "post.errors.unauthorized.title" as const,
      description: "post.errors.unauthorized.description" as const,
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "post.errors.forbidden.title" as const,
      description: "post.errors.forbidden.description" as const,
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "post.errors.notFound.title" as const,
      description: "post.errors.notFound.description" as const,
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "post.errors.server.title" as const,
      description: "post.errors.server.description" as const,
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "post.errors.unknown.title" as const,
      description: "post.errors.unknown.description" as const,
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "post.errors.unsavedChanges.title" as const,
      description: "post.errors.unsavedChanges.description" as const,
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "post.errors.conflict.title" as const,
      description: "post.errors.conflict.description" as const,
    },
  },

  successTypes: {
    title: "post.success.title" as const,
    description: "post.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        basicInfo: {
          email: "customer@example.com",
          password: "password123",
          privateName: "Customer Full Name",
          publicName: "Customer",
          country: "GLOBAL",
          language: "en",
        },
        adminSettings: {
          roles: [UserRole.CUSTOMER],
          emailVerified: false,
          isActive: true,
          leadId: null,
        },
      },
    },
    responses: {
      default: {
        success: {
          created: true,
          message: "User created successfully",
        },
        userInfo: {
          id: "123e4567-e89b-12d3-a456-426614174000",
          email: "customer@example.com",
          privateName: "Customer Full Name",
          publicName: "Customer",
          createdAt: "2023-01-01T00:00:00.000Z",
        },
        responseId: "123e4567-e89b-12d3-a456-426614174000",
        responseLeadId: null,
        responseEmail: "customer@example.com",
        responsePrivateName: "Customer Full Name",
        responsePublicName: "Customer",
        responseEmailVerified: false,
        responseIsActive: true,
        responseStripeCustomerId: null,
        responseUserRoles: [
          {
            id: "550e8400-e29b-41d4-a716-446655440001",
            role: UserRole.CUSTOMER,
          },
        ],
        responseCreatedAt: "2023-01-01T00:00:00.000Z",
        responseUpdatedAt: "2023-01-01T00:00:00.000Z",
      },
    },
  },
});

// Extract types using the new enhanced system
export type UserCreateRequestInput = typeof POST.types.RequestInput;
export type UserCreateRequestOutput = typeof POST.types.RequestOutput;
export type UserCreateResponseInput = typeof POST.types.ResponseInput;
export type UserCreateResponseOutput = typeof POST.types.ResponseOutput;

/**
 * Export definitions
 */
const definitions = {
  POST,
} as const;
export default definitions;
