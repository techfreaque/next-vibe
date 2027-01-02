/**
 * run_code Definition
 * POST: run Python in a sandbox on the caller's Cortex files.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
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

import { FEATURE_COSTS } from "@/products/repository-client";

import {
  RUN_CODE_ALIAS,
  RUN_CODE_KEBAB_ALIAS,
  RUN_CODE_LIMITS,
} from "./constants";
import { scopedTranslation } from "./i18n";

const RunCodeWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RunCodeWidget })),
);

export const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "run-code"],
  allowedInPublicChat: true,
  aliases: [RUN_CODE_ALIAS, RUN_CODE_KEBAB_ALIAS, "python"] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  defaultAiPinned: [UserRole.CUSTOMER, UserRole.ADMIN] as const,

  title: "post.title" as const,
  titleShort: "post.titleShort" as const,
  description: "post.description" as const,
  aiDescription: "post.aiDescription" as const,
  dynamicTitle: ({ response }) => {
    const first = response?.outputFiles?.[0];
    if (first) {
      return {
        message: "post.dynamicTitle" as const,
        messageParams: { path: first.path },
      };
    }
    return undefined;
  },
  statusBadge: {
    loading: {
      label: "post.status.loading" as const,
      color: "bg-amber-500/10 text-amber-500",
    },
    done: {
      label: "post.status.done" as const,
      color: "bg-green-500/10 text-green-500",
    },
  },
  icon: "code",
  resultSummary: ({ response }) =>
    response.ok === undefined ? undefined : { codeRuns: 1 },
  resultFiles: ({ response }) => response.outputFiles ?? [],
  category: "ai",
  subCategory: "Tools",
  tags: ["post.tags.code" as const, "post.tags.files" as const],
  defaultExpanded: true,
  compactDisplay: ({ response }) =>
    response?.outputFiles?.length ? "open" : "row",
  // Base price per run; CPU time past the included seconds is billed after
  // the run (repository.ts, FEATURE_COSTS.RUN_CODE_PER_CPU_SECOND).
  credits: FEATURE_COSTS.RUN_CODE,
  // The sandbox bounds itself (RUN_CODE_LIMITS: CPU, memory, wall clock).
  timeoutMs: 0,

  fields: customWidgetObject({
    render: RunCodeWidget,
    usage: { request: "data", response: true } as const,
    children: {
      // === REQUEST ===
      code: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.fields.code.label" as const,
        description: "post.fields.code.description" as const,
        placeholder: "post.fields.code.placeholder" as const,
        columns: 12,
        schema: z
          .string({ error: "post.errors.validation.description" })
          .min(1, { error: "post.errors.validation.description" })
          .max(RUN_CODE_LIMITS.codeChars),
      }),
      files: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "post.fields.files.label" as const,
        description: "post.fields.files.description" as const,
        placeholder: "post.fields.files.placeholder" as const,
        columns: 12,
        schema: z
          .array(z.string().trim().min(1).max(2048))
          .max(RUN_CODE_LIMITS.inputFiles)
          .optional(),
      }),

      // === RESPONSE ===
      ok: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.ok.text" as const,
        schema: z.boolean(),
      }),
      stdout: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.stdout.content" as const,
        schema: z.string(),
      }),
      stderr: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.stderr.content" as const,
        schema: z.string(),
      }),
      error: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.error.content" as const,
        schema: z.string().nullable(),
      }),
      outputFiles: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          columns: 12,
          usage: { response: true },
          children: {
            path: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.outputFiles.path.content" as const,
              schema: z.string(),
            }),
            size: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "post.response.outputFiles.size.text" as const,
              schema: z.number(),
            }),
            mimeType: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.outputFiles.mimeType.content" as const,
              schema: z.string(),
            }),
            created: responseField(scopedTranslation, {
              type: WidgetType.BADGE,
              text: "post.response.outputFiles.created.text" as const,
              schema: z.boolean(),
            }),
            downloadUrl: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "post.response.outputFiles.downloadUrl.content" as const,
              schema: z.string(),
            }),
          },
        }),
      }),
      notes: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "post.response.notes.content" as const,
        schema: z.array(z.string()),
      }),
      cpuSeconds: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.cpuSeconds.text" as const,
        schema: z.number(),
      }),
      wallMs: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.wallMs.text" as const,
        schema: z.number(),
      }),
      /** Only in the partial result while the run waits for a free sandbox. */
      queuePosition: responseField(scopedTranslation, {
        type: WidgetType.BADGE,
        text: "post.response.queuePosition.text" as const,
        schema: z.number().optional(),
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
      csvToXlsx: {
        code: 'import pandas as pd\ndf = pd.read_csv("/documents/data/shops.csv")\ndf.sort_values("state").to_excel("/documents/exports/shops.xlsx", index=False)\nprint(len(df), "rows")',
      },
      readUpload: {
        code: 'import pandas as pd\nprint(pd.read_excel("/uploads/documents/sales-q3-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/sales.xlsx").describe())',
        files: [
          "/uploads/documents/sales-q3-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/sales-xlsx.md",
        ],
      },
    },
    responses: {
      csvToXlsx: {
        ok: true,
        stdout: "1873 rows",
        stderr: "",
        error: null,
        outputFiles: [
          {
            path: "/documents/exports/shops.xlsx",
            size: 98304,
            mimeType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            created: true,
            downloadUrl:
              "https://unbottled.ai/api/en-GLOBAL/vibe/agent/cortex/read?download=true&path=%2Fdocuments%2Fexports%2Fshops.xlsx",
          },
        ],
        notes: [],
        cpuSeconds: 2.4,
        wallMs: 2870,
      },
      readUpload: {
        ok: true,
        stdout: "        revenue\ncount     92.0\nmean    1830.5",
        stderr: "",
        error: null,
        outputFiles: [],
        notes: [
          "Loaded /uploads/documents/sales-q3-0b6e8f2a-4c1d-4e9f-8a7b-3c5d7e9f1a2b/sales.xlsx",
        ],
        cpuSeconds: 1.1,
        wallMs: 1490,
      },
    },
  },
});

export type RunCodeRequestOutput = typeof POST.types.RequestOutput;
export type RunCodeResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST };
export default definitions;
