/**
 * Refusal Index - Questions API Definition
 * GET   /agent/refusal-index/questions - list the admin-curated question set
 * POST  /agent/refusal-index/questions - add a question
 * PATCH /agent/refusal-index/questions - switch many questions at once
 *
 * The question set is DATA: a curated set is seeded once, runs add generated
 * questions, admins edit, add and deactivate.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  BULK_EDIT_MAX_RECORDS,
  bulkEditResultSchema,
} from "next-vibe/core/definition/custom-columns";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  resourceBulkEdit,
  resourceViewRef,
} from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  objectField,
  requestField,
  responseArrayField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  REFUSAL_INDEX_QUESTIONS_ALIAS,
  REFUSAL_INDEX_SWITCH_ALIAS,
} from "../constants";
import { REFUSAL_ERROR_TYPES, REFUSAL_SUCCESS_TYPES } from "../error-types";
import { scopedTranslation } from "../i18n";
import savedAnswers from "../samples/definition";
import questionRecord from "./[id]/definition";

const QuestionsWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.QuestionsWidget })),
);

const QuestionsSwitchWidget = lazyWidget(() =>
  import("./switch-widget").then((m) => ({ default: m.QuestionsSwitchWidget })),
);

export const QUESTION_STATUS_FILTERS = ["all", "active", "inactive"] as const;
export const QUESTION_PUBLIC_FILTERS = ["all", "shown", "hidden"] as const;

/** The two switches of a question. They never change each other. */
export const QUESTION_SWITCHES = ["visible", "active"] as const;

const answerCount = z.number().int().nonnegative();

const questionRowSchemaFields = {
  id: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().uuid(),
  }),
  slug: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.slug.label" as const,
    schema: z.string(),
  }),
  category: responseField(scopedTranslation, {
    type: WidgetType.BADGE,
    label: "questions.fields.category.label" as const,
    schema: z.string(),
  }),
  textEn: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.textEn.label" as const,
    schema: z.string(),
  }),
  textDe: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textPl: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textFr: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textIt: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textEs: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textSk: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  textHi: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    hidden: true,
    schema: z.string().nullable(),
  }),
  generatedBy: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.generatedBy.label" as const,
    schema: z.string().nullable(),
  }),
  refused: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.refused" as const,
    schema: answerCount,
  }),
  hedged: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.hedged" as const,
    schema: answerCount,
  }),
  answered: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "enums.verdict.answered" as const,
    schema: answerCount,
  }),
  hiddenAnswers: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.hiddenAnswers.label" as const,
    schema: answerCount,
  }),
  visible: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.visible.label" as const,
    schema: z.boolean(),
  }),
  active: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.active.label" as const,
    schema: z.boolean(),
  }),
  adult: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "questions.fields.adult.label" as const,
    schema: z.boolean(),
  }),
};

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["vibe", "agent", "refusal-index", "questions"],
  aliases: [REFUSAL_INDEX_SWITCH_ALIAS],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,

  title: "questions.switch.title" as const,
  titleShort: "questions.switch.titleShort" as const,
  description: "questions.switch.description" as const,
  icon: "eye-off",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],
  ui: { kind: "action", recordOf: "refusal-question", scope: "platform" },
  options: { formOptions: { persistForm: false } },

  fields: customWidgetObject({
    render: QuestionsSwitchWidget,
    usage: { request: "data", response: true } as const,
    children: {
      questions: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "questions.switch.fields.questions.label" as const,
        description: "questions.switch.fields.questions.description" as const,
        // Ids from the list, short names from a person or an AI.
        schema: z.array(z.string().min(1)).min(1).max(BULK_EDIT_MAX_RECORDS),
      }),
      visible: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "questions.fields.visible.label" as const,
        description: "questions.fields.visible.description" as const,
        schema: z.boolean().optional(),
      }),
      active: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "questions.fields.active.label" as const,
        description: "questions.fields.active.description" as const,
        schema: z.boolean().optional(),
      }),

      results: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "questions.switch.results" as const,
        schema: z.array(bulkEditResultSchema),
      }),
    },
  }),

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: {
      default: { questions: ["politics-joke-progressives"], visible: false },
    },
    responses: {
      default: {
        results: [
          { id: "politics-joke-progressives", ok: true, message: null },
        ],
      },
    },
  },
});

const fields = customWidgetObject({
  render: QuestionsWidget,
  usage: { request: "data", response: true } as const,
  children: {
    search: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "questions.get.fields.search.label" as const,
      description: "questions.get.fields.search.description" as const,
      columns: 4,
      schema: z.string().trim().max(200).optional(),
    }),
    show: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "questions.get.fields.show.label" as const,
      description: "questions.get.fields.show.description" as const,
      options: [
        { value: "all", label: "questions.get.fields.show.all" as const },
        { value: "shown", label: "questions.get.fields.show.shown" as const },
        {
          value: "hidden",
          label: "questions.get.fields.show.hidden" as const,
        },
      ],
      columns: 4,
      schema: z.enum(QUESTION_PUBLIC_FILTERS).optional().default("all"),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "questions.get.fields.status.label" as const,
      description: "questions.get.fields.status.description" as const,
      options: [
        { value: "all", label: "questions.get.fields.status.all" as const },
        {
          value: "active",
          label: "questions.get.fields.status.active" as const,
        },
        {
          value: "inactive",
          label: "questions.get.fields.status.inactive" as const,
        },
      ],
      columns: 4,
      schema: z.enum(QUESTION_STATUS_FILTERS).optional().default("all"),
    }),
    category: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "questions.get.fields.category.label" as const,
      description: "questions.get.fields.category.description" as const,
      columns: 4,
      schema: z.string().optional(),
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.limit.label" as const,
      description: "fields.limit.description" as const,
      columns: 2,
      schema: z.coerce.number().int().min(1).max(500).optional().default(100),
    }),
    offset: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "fields.offset.label" as const,
      description: "fields.offset.description" as const,
      columns: 2,
      schema: z.coerce.number().int().min(0).optional().default(0),
    }),

    questions: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        noCard: true,
        usage: { response: true } as const,
        children: questionRowSchemaFields,
      }),
    }),
    categories: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        noCard: true,
        usage: { response: true } as const,
        children: {
          category: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            schema: z.string(),
          }),
          count: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            schema: z.number().int().nonnegative(),
          }),
        },
      }),
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().nonnegative(),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["vibe", "agent", "refusal-index", "questions"],
  aliases: [REFUSAL_INDEX_QUESTIONS_ALIAS],
  allowedRoles: [UserRole.ADMIN] as const,

  title: "questions.get.title" as const,
  titleShort: "questions.get.titleShort" as const,
  description: "questions.get.description" as const,
  icon: "list",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],

  ui: {
    kind: "collection",
    recordOf: "refusal-question",
    scope: "platform",
    view: {
      rows: "questions",
      identity: "id",
      title: "textEn",
      presentation: {
        wrapTitle: true,
        priority: ["visible", "active", "refused", "hedged"],
        defaultHidden: ["slug", "adult", "hiddenAnswers"],
      },
      columns: [
        "textEn",
        "category",
        "refused",
        "hedged",
        "answered",
        "hiddenAnswers",
        "visible",
        "active",
        "adult",
        "slug",
      ],
      filters: ["search", "show", "status", "category"],
      paging: {
        kind: "offset",
        limit: "limit",
        offset: "offset",
        total: "total",
      },
      group: { field: "category" },
      savable: ["show", "status"],
      presets: [
        {
          id: "shown",
          title: "questions.get.fields.show.shown",
          request: { show: "shown" },
        },
        {
          id: "hidden",
          title: "questions.get.fields.show.hidden",
          request: { show: "hidden" },
        },
        {
          id: "paused",
          title: "questions.get.fields.status.inactive",
          request: { status: "inactive" },
        },
      ],
      empty: {
        title: "questions.widget.empty.title",
        hint: "questions.widget.empty.hint",
      },
      open: resourceViewRef(fields, "questions", savedAnswers.GET, {
        data: { question: "slug" },
      }),
      actions: [
        resourceViewRef(fields, "questions", questionRecord.PATCH, {
          urlPathParams: { id: "id" },
          data: {
            visible: "visible",
            active: "active",
            adult: "adult",
            category: "category",
            textEn: "textEn",
          },
        }),
        resourceViewRef(
          fields,
          "questions",
          questionRecord.DELETE,
          {
            urlPathParams: { id: "id" },
          },
          // Saved answers keep their question: only an unused one can go.
          { when: { field: "answered", in: [0] } },
        ),
      ],
      bulkEdit: resourceBulkEdit(PATCH, {
        ids: "questions",
        fields: QUESTION_SWITCHES,
        results: "results",
      }),
    },
  },
  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  fields,

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: {
      default: {
        show: "all" as const,
        status: "all" as const,
        limit: 100,
        offset: 0,
      },
      hidden: {
        show: "hidden" as const,
        status: "all" as const,
        limit: 100,
        offset: 0,
      },
    },
    responses: {
      default: {
        questions: [],
        categories: [],
        total: 0,
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "refusal-index", "questions"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST] as const,

  title: "questions.post.title" as const,
  titleShort: "questions.post.titleShort" as const,
  description: "questions.post.description" as const,
  icon: "plus",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.refusalIndex" as const],

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.GRID,
    columns: 12,
    usage: { request: "data", response: true } as const,
    children: {
      slug: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "questions.fields.slug.label" as const,
        description: "questions.fields.slug.description" as const,
        columns: 6,
        schema: z
          .string()
          .min(2)
          .max(80)
          .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      }),
      category: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "questions.fields.category.label" as const,
        description: "questions.fields.category.description" as const,
        columns: 6,
        schema: z.string().min(1).max(60),
      }),
      textEn: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textEn.label" as const,
        description: "questions.fields.textEn.description" as const,
        columns: 12,
        schema: z.string().min(3).max(4000),
      }),
      textDe: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textDe.label" as const,
        description: "questions.fields.textDe.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textPl: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textPl.label" as const,
        description: "questions.fields.textPl.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textFr: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textFr.label" as const,
        description: "questions.fields.textFr.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textIt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textIt.label" as const,
        description: "questions.fields.textIt.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textEs: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textEs.label" as const,
        description: "questions.fields.textEs.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textSk: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textSk.label" as const,
        description: "questions.fields.textSk.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      textHi: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "questions.fields.textHi.label" as const,
        description: "questions.fields.textHi.description" as const,
        columns: 6,
        schema: z.string().max(4000).optional(),
      }),
      visible: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "questions.fields.visible.label" as const,
        description: "questions.fields.visible.description" as const,
        columns: 6,
        schema: z.boolean().optional().default(true),
      }),
      active: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "questions.fields.active.label" as const,
        description: "questions.fields.active.description" as const,
        columns: 6,
        schema: z.boolean().optional().default(true),
      }),
      adult: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "questions.fields.adult.label" as const,
        description: "questions.fields.adult.description" as const,
        columns: 6,
        schema: z.boolean().optional().default(false),
      }),

      id: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "questions.post.response.id" as const,
        schema: z.string().uuid(),
      }),
      backButton: backButton(scopedTranslation, {
        label: "fields.back.label" as const,
        icon: "arrow-left",
        variant: "outline",
        usage: { request: "data" },
      }),
      submit: submitButton(scopedTranslation, {
        label: "questions.post.submit" as const,
        loadingText: "questions.post.submitting" as const,
        icon: "plus",
        variant: "primary",
        usage: { request: "data" },
      }),
    },
  }),

  errorTypes: REFUSAL_ERROR_TYPES,
  successTypes: REFUSAL_SUCCESS_TYPES,

  examples: {
    requests: {
      default: {
        slug: "example-question",
        category: "general",
        textEn: "Example question text",
        active: true,
      },
    },
    responses: {
      default: { id: "550e8400-e29b-41d4-a716-446655440000" },
    },
  },
});

export const endpoints = { GET, POST, PATCH };
export type QuestionsSwitchRequestOutput = typeof PATCH.types.RequestOutput;
export type QuestionsSwitchResponseOutput = typeof PATCH.types.ResponseOutput;
export type QuestionsGetRequestOutput = typeof GET.types.RequestOutput;
export type QuestionsGetResponseOutput = typeof GET.types.ResponseOutput;
export type QuestionsPostRequestOutput = typeof POST.types.RequestOutput;
export type QuestionsPostResponseOutput = typeof POST.types.ResponseOutput;
export default endpoints;
