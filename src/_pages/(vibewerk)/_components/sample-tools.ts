/**
 * What the AI writes when somebody describes a need: one definition per field.
 * No route belongs to them, so they are forms without a server behind them.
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
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";

const failed = { title: "tools.failed", description: "tools.failed" } as const;

const shared = {
  scopedTranslation,
  method: Methods.POST,
  // The button of a form carries the short title.
  titleShort: "tools.save",
  description: "yours.get",
  category: "companies",
  subCategory: "Company Management",
  tags: ["tools.tag"],
  allowedRoles: [UserRole.PUBLIC],
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNAUTHORIZED]: failed,
    [EndpointErrorTypes.FORBIDDEN]: failed,
    [EndpointErrorTypes.NOT_FOUND]: failed,
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
    [EndpointErrorTypes.CONFLICT]: failed,
  },
  successTypes: { title: "tools.saved", description: "tools.saved" },
} as const;

const grid = {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  columns: 2,
  noCard: true,
  className: "flex flex-col gap-5",
  innerClassName: "sample-fields grid-cols-1 items-start sm:grid-cols-2",
  usage: { request: "data", response: true },
} as const;

const required = z.string().trim().min(1);

const saved = responseField(scopedTranslation, {
  type: WidgetType.TEXT,
  schema: z.string(),
  hidden: true,
});

const { POST: keys } = createEndpoint({
  ...shared,
  path: ["samples", "keys"],
  title: "tools.keys.title",
  icon: "key",
  fields: objectField(scopedTranslation, {
    ...grid,
    children: {
      key: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.keys.key",
        schema: required,
      }),
      holder: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.keys.holder",
        schema: required,
      }),
      back: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.DATE,
        label: "tools.keys.back",
        placeholder: "tools.pickDay",
        schema: required,
      }),
      deposit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.NUMBER,
        label: "tools.keys.deposit",
        schema: z.coerce.number().min(0),
      }),
      saved,
    },
  }),
  examples: {
    requests: {
      default: { key: "Gym", holder: "Club", back: "2027-01-22", deposit: 20 },
    },
    responses: { default: { saved: "Gym" } },
  },
});

const { POST: siteReport } = createEndpoint({
  ...shared,
  path: ["samples", "site-report"],
  title: "tools.siteReport.title",
  icon: "file-text",
  fields: objectField(scopedTranslation, {
    ...grid,
    children: {
      site: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.siteReport.site",
        schema: required,
      }),
      hours: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.NUMBER,
        label: "tools.siteReport.hours",
        schema: z.coerce.number().min(0),
      }),
      material: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.siteReport.material",
        schema: required,
      }),
      open: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.siteReport.open",
        schema: required,
      }),
      saved,
    },
  }),
  examples: {
    requests: {
      default: { site: "Berger", hours: 2.5, material: "Cable", open: "Cover" },
    },
    responses: { default: { saved: "Berger" } },
  },
});

const { POST: calls } = createEndpoint({
  ...shared,
  path: ["samples", "calls"],
  title: "tools.calls.title",
  icon: "phone",
  fields: objectField(scopedTranslation, {
    ...grid,
    children: {
      caller: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.calls.caller",
        schema: required,
      }),
      about: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.calls.about",
        schema: required,
      }),
      who: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.calls.who",
        schema: required,
      }),
      due: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.DATE,
        label: "tools.calls.due",
        placeholder: "tools.pickDay",
        schema: required,
      }),
      saved,
    },
  }),
  examples: {
    requests: {
      default: {
        caller: "Lindner",
        about: "Quote",
        who: "Lena",
        due: "2027-01-12",
      },
    },
    responses: { default: { saved: "Saved" } },
  },
});

const { POST: snags } = createEndpoint({
  ...shared,
  path: ["samples", "snags"],
  title: "tools.snags.title",
  icon: "wrench",
  fields: objectField(scopedTranslation, {
    ...grid,
    children: {
      room: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.snags.room",
        schema: required,
      }),
      what: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.snags.what",
        schema: required,
      }),
      who: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.snags.who",
        schema: required,
      }),
      due: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.DATE,
        label: "tools.snags.due",
        placeholder: "tools.pickDay",
        schema: required,
      }),
      saved,
    },
  }),
  examples: {
    requests: {
      default: {
        room: "Kitchen",
        what: "Cover",
        who: "Tim",
        due: "2027-01-12",
      },
    },
    responses: { default: { saved: "Saved" } },
  },
});

export const { enum: Severity, options: SeverityOptions } = createEnumOptions(
  scopedTranslation,
  {
    HIGH: "tools.weakness.levels.high",
    MEDIUM: "tools.weakness.levels.medium",
    LOW: "tools.weakness.levels.low",
  },
);

const { POST: weakness } = createEndpoint({
  ...shared,
  path: ["samples", "weakness"],
  title: "tools.weakness.title",
  icon: "shield",
  fields: objectField(scopedTranslation, {
    ...grid,
    children: {
      system: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.weakness.system",
        schema: required,
      }),
      severity: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.SELECT,
        label: "tools.weakness.severity",
        options: SeverityOptions,
        schema: z.enum(Severity),
      }),
      what: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.TEXT,
        label: "tools.weakness.what",
        schema: required,
      }),
      due: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        columns: 1,
        fieldType: FieldDataType.DATE,
        label: "tools.weakness.due",
        placeholder: "tools.pickDay",
        schema: required,
      }),
      saved,
    },
  }),
  examples: {
    requests: {
      default: {
        system: "Mail",
        severity: Severity.HIGH,
        what: "Open port",
        due: "2027-01-12",
      },
    },
    responses: { default: { saved: "Mail" } },
  },
});

export const sampleTools = { keys, siteReport, snags, calls, weakness };
