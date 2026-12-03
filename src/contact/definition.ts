/**
 * Contact API Endpoint Definitions
 * Defines the API endpoints for contact form submissions
 */

import { translatedValueSchema } from "next-vibe/core/definition/common.schema";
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
  widgetField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CONTACT_FORM_ALIAS } from "./constants";
import {
  ContactPriority,
  ContactPriorityOptions,
  ContactSubject,
  ContactSubjectOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { isContactMessageEmpty } from "./message";

const ContactFormWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ContactFormWidget })),
);

/**
 * Contact form endpoint
 */
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["contact"],
  title: "title",
  titleShort: "titleShort",
  description: "description",
  category: "messenger",
  subCategory: "Messages",
  icon: "mail",
  aliases: [CONTACT_FORM_ALIAS],
  requiresConfirmation: true,
  tags: [
    "tags.contactForm",
    "tags.contactUs",
    "tags.contactSubmission",
    "tags.helpSupport",
  ],

  allowedRoles: [
    UserRole.PUBLIC,
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],

  fields: customWidgetObject({
    render: ContactFormWidget,
    usage: { request: "data", response: true } as const,
    children: {
      name: requestField(scopedTranslation, {
        schema: z.string().min(2),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "form.fields.name.label",
        description: "form.fields.name.description",
        placeholder: "form.fields.name.placeholder",
        columns: 12,
      }),
      email: requestField(scopedTranslation, {
        // A cleared input submits an empty string. All other values must be email addresses.
        schema: z
          .email({ pattern: new RegExp(`^$|${z.regexes.email.source}`) })
          .optional(),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.EMAIL,
        label: "form.fields.email.label",
        description: "form.fields.email.description",
        placeholder: "form.fields.email.placeholder",
        theme: { descriptionStyle: "inline" },
        columns: 12,
      }),
      subject: requestField(scopedTranslation, {
        schema: z.enum(ContactSubject).default(ContactSubject.HELP_SUPPORT),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.subject.label",
        description: "form.fields.subject.description",
        placeholder: "form.fields.subject.placeholder",
        options: ContactSubjectOptions,
        columns: 12,
      }),
      message: requestField(scopedTranslation, {
        schema: z.string().superRefine((message, ctx) => {
          // Empty messages reach the repository for a localized error and a log entry.
          if (message.length < 10 && !isContactMessageEmpty(message)) {
            ctx.addIssue({
              code: "too_small",
              origin: "string",
              minimum: 10,
              inclusive: true,
            });
          }
        }),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "form.fields.message.label",
        description: "form.fields.message.description",
        placeholder: "form.fields.message.placeholder",
        columns: 12,
      }),
      priority: requestField(scopedTranslation, {
        schema: z.enum(ContactPriority).optional(),
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "form.fields.priority.label",
        description: "form.fields.priority.description",
        placeholder: "form.fields.priority.placeholder",
        options: ContactPriorityOptions,
        columns: 12,
      }),

      // === RESPONSE FIELDS ===
      success: responseField(scopedTranslation, {
        schema: translatedValueSchema,
        type: WidgetType.ALERT,
        columns: 12,
      }),

      submitButton: widgetField(scopedTranslation, {
        type: WidgetType.SUBMIT_BUTTON,
        text: "form.submitButton.label",
        loadingText: "form.submitButton.loadingText",
        icon: "send",
        variant: "default",
        size: "default",
        columns: 12,
        usage: { request: "data" },
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        name: "John Doe",
        email: "john.doe@example.com",
        subject: ContactSubject.GENERAL_INQUIRY,
        message:
          "I would like to learn more about your social media management services.",
        priority: ContactPriority.MEDIUM,
      },
      success: {
        name: "Jane Smith",
        email: "jane.smith@company.com",
        subject: ContactSubject.PARTNERSHIP,
        message: "We are interested in discussing a potential partnership.",
        priority: ContactPriority.HIGH,
      },
      general: {
        name: "Bob Wilson",
        email: "bob@startup.io",
        subject: ContactSubject.FEATURE_REQUEST,
        message: "Can we schedule a demo of your platform?",
        priority: ContactPriority.MEDIUM,
      },
    },
    responses: {
      default: {
        success: "Your message reached our support team.",
      },
      success: {
        success: "Your message reached our support team.",
      },
      general: {
        success: "Your message reached our support team.",
      },
    },
  },
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation.title",
      description: "errors.validation.description",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.network.title",
      description: "errors.network.description",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errors.unauthorized.title",
      description: "errors.unauthorized.description",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errors.forbidden.title",
      description: "errors.forbidden.description",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errors.notFound.title",
      description: "errors.notFound.description",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errors.serverError.title",
      description: "errors.serverError.description",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errors.unknown.title",
      description: "errors.unknown.description",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errors.unsavedChanges.title",
      description: "errors.unsavedChanges.description",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict.title",
      description: "errors.conflict.description",
    },
  },
  successTypes: {
    title: "success.title",
    description: "success.description",
  },
});

export type ContactRequest = typeof POST.types.RequestOutput;
export type ContactResponse = typeof POST.types.ResponseOutput;

const endpoints = { POST };
export default endpoints;
