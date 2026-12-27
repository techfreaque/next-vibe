/**
 * Cortex Audit Definition
 * "Check everything": the server makes the work list, hands over the files and
 * keeps the findings.
 */

import { dateSchema } from "next-vibe/core/definition/common.schema";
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

import { readPageSchema } from "../_shared/coverage-schema";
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
  dynamicTitle: ({ response }) =>
    response?.filesTotal === undefined
      ? undefined
      : {
          message: response.complete
            ? ("post.view.complete" as const)
            : ("post.view.open" as const),
          messageParams: {
            done: response.filesDone ?? 0,
            total: response.filesTotal,
          },
        },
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
  // Every batch counts the files it brought, so the batches add up to the check.
  resultSummary: ({ request, response }) => {
    const refused = new Set(response.rejected?.map(({ path }) => path));
    const kept =
      response.filesDone === undefined
        ? []
        : (request?.findings ?? []).filter(({ path }) => !refused.has(path));
    return {
      filesChecked: kept.map(({ path }) => path),
      findings: kept.flatMap(({ path, status }) =>
        status === "finding" ? [path] : [],
      ),
    };
  },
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
        // Left out: the check this chat is working on, else everything.
        schema: z.string().optional(),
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
              // The status decides, never the words of the finding.
              status: z.enum(["clean", "finding"]),
              finding: z.string().max(2_000).optional(),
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
      // What to do now, with the call that does it.
      next: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.next.content" as const,
        schema: z.string(),
      }),
      // The next files without a finding, with their text. "read": the text
      // was handed over before, only the finding is missing.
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
            content: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.content.content" as const,
              schema: z.string().optional(),
            }),
            // Which lines the text holds; a long file comes in several parts.
            startByte: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.number().int().optional(),
            }),
            totalLines: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: z.number().int().optional(),
            }),
            page: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: readPageSchema.optional(),
            }),
            updatedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              hidden: true,
              schema: dateSchema.optional(),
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
              schema: z.enum([
                "partly",
                "changed",
                "unread",
                "missing",
                "unreadable",
                "empty",
              ]),
            }),
          },
        }),
      }),
      // Files with a finding, once no file is open (or from findingsFrom on).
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
            status: "finding",
            finding: "Names the old project title.",
          },
          { path: "/documents/plan.md", status: "clean" },
        ],
      },
    },
    responses: {
      start: {
        folder: "/",
        filesDone: 0,
        filesTotal: 2,
        complete: false,
        note: "0 of 2 files are checked. Still open: 2.",
        next: 'Check the files below, then call cortex-audit with {"path":"/","findings":[{"path":"/documents/plan.md","status":"clean"}]}.',
        toCheck: [
          {
            path: "/documents/plan.md",
            read: false,
            content: "# Plan",
            totalLines: 1,
            page: { firstLine: 1, lastLine: 1, returnedBytes: 6 },
            updatedAt: "2026-12-01T10:00:00Z",
          },
        ],
        rejected: [],
        allFindings: [],
      },
      findings: {
        folder: "/",
        filesDone: 2,
        filesTotal: 2,
        complete: true,
        note: "All 2 files are checked.",
        next: "Write the report.",
        toCheck: [],
        rejected: [],
        allFindings: [
          {
            path: "/memories/context/preferences.md",
            finding: "Names the old project title.",
          },
        ],
      },
    },
  },
});

export type CortexAuditRequestInput = typeof POST.types.RequestInput;
export type CortexAuditRequestOutput = typeof POST.types.RequestOutput;
export type CortexAuditResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
