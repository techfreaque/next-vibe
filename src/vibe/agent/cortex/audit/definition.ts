/**
 * Cortex Audit Definition
 * "Check everything": the server makes the work list and counts the findings.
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
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { CORTEX_AUDIT_ALIAS } from "../constants";
import { scopedTranslation } from "./i18n";

const CortexAuditWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CortexAuditWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "cortex", "audit"],
  aliases: [CORTEX_AUDIT_ALIAS] as const,
  // Only a chat has reads to check a finding against.
  allowedRoles: [
    UserRole.CUSTOMER,
    UserRole.ADMIN,
    UserRole.CLI_OFF,
    UserRole.MCP_OFF,
  ] as const,
  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  statusBadge: {
    loading: {
      label: "post.status.loading" as const,
      color: "bg-blue-500/10 text-blue-500",
    },
    done: {
      label: "post.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "check-circle",
  category: "cortex",
  tags: ["post.tags.cortex" as const],

  fields: customWidgetObject({
    render: CortexAuditWidget,
    usage: { request: "data", response: true } as const,
    children: {
      path: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.fields.path.label" as const,
        description: "post.fields.path.description" as const,
        columns: 12,
        schema: z.string().optional().default("/"),
      }),
      findings: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "post.fields.findings.label" as const,
        description: "post.fields.findings.description" as const,
        columns: 12,
        schema: z
          .array(
            z.object({
              path: z.string().min(1),
              finding: z.string().min(1).max(2_000),
            }),
          )
          .max(50)
          .optional(),
      }),
      findingsFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "post.fields.findingsFrom.label" as const,
        description: "post.fields.findingsFrom.description" as const,
        columns: 6,
        schema: z.number().int().min(0).optional(),
      }),
      restart: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "post.fields.restart.label" as const,
        description: "post.fields.restart.description" as const,
        columns: 6,
        schema: z.boolean().optional(),
      }),

      folder: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.fields.path.label" as const,
        schema: z.string(),
      }),
      filesDone: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesDone.content" as const,
        schema: z.number().int(),
      }),
      filesTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.filesTotal.content" as const,
        schema: z.number().int(),
      }),
      complete: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.complete.text" as const,
        schema: z.boolean(),
      }),
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.note.content" as const,
        schema: z.string(),
      }),
      // The next files without a finding. "read" ones need only the finding.
      toCheck: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true } as const,
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.file.content" as const,
              schema: z.string(),
            }),
            read: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "post.response.read.text" as const,
              schema: z.boolean(),
            }),
          },
        }),
      }),
      rejected: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true } as const,
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.file.content" as const,
              schema: z.string(),
            }),
            reason: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.reason.content" as const,
              schema: z.string(),
            }),
            // The reason as data: a card says it in its viewer's language.
            state: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.enum(["partly", "changed", "unread", "missing"]),
            }),
          },
        }),
      }),
      // Everything found, once no file is open (or from findingsFrom on).
      allFindings: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true } as const,
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.file.content" as const,
              schema: z.string(),
            }),
            finding: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.finding.content" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      findingsNext: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.fields.findingsFrom.label" as const,
        schema: z.number().int().optional(),
      }),
    },
  }),

  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "post.errors.validation.title" as const,
      description: "post.errors.validation.description" as const,
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "post.errors.network.title" as const,
      description: "post.errors.network.description" as const,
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
      start: { path: "/" },
      findings: {
        path: "/",
        findings: [
          {
            path: "/memories/context/preferences.md",
            finding: "Up to date, no contradictions.",
          },
        ],
      },
    },
    responses: {
      start: {
        folder: "/",
        filesDone: 0,
        filesTotal: 2,
        complete: false,
        note: "0 of 2 files checked. 2 are open.",
        toCheck: [
          { path: "/memories/context/preferences.md", read: true },
          { path: "/documents/plan.md", read: false },
        ],
        rejected: [],
        allFindings: [],
      },
      findings: {
        folder: "/",
        filesDone: 1,
        filesTotal: 2,
        complete: false,
        note: "1 of 2 files checked. 1 is open.",
        toCheck: [{ path: "/documents/plan.md", read: false }],
        rejected: [],
        allFindings: [],
      },
    },
  },
});

export type CortexAuditRequestOutput = typeof POST.types.RequestOutput;
export type CortexAuditResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
