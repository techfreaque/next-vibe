/**
 * Timesheet Entry Delete
 * DELETE: remove logged hours that were entered by mistake. Billed hours
 * are locked.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../../../i18n";
import {
  PROJECTS_EXAMPLE_IDS,
  projectsAllowedRoles,
  projectsErrorTypes,
} from "../../../shared/definition-shared";
import { projectViewMutationOptions } from "../../../shared/refresh";

const TimesheetDeleteWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimesheetDeleteWidget })),
);

const { DELETE } = createEndpoint({
  scopedTranslation,
  method: Methods.DELETE,
  path: ["projects", "timesheet", "[entryId]", "delete"],
  aliases: ["projects-timesheet-delete"],
  title: "timesheetDelete.title" as const,
  titleShort: "timesheetDelete.titleShort" as const,
  description: "timesheetDelete.description" as const,
  category: "projects",
  subCategory: "Projects: Timesheets",
  icon: "trash" as const,
  tags: ["tags.projects" as const, "tags.timesheet" as const],
  allowedRoles: projectsAllowedRoles,
  ui: { kind: "action", recordOf: "timesheet-entry", scope: "company" },
  options: { mutationOptions: projectViewMutationOptions },

  fields: customWidgetObject({
    render: TimesheetDeleteWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      entryId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.entryId.label" as const,
        description: "fields.entryId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "description",
      }),

      deletedId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.deletedId" as const,
        schema: z.uuid(),
      }),
      hours: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.hours.label" as const,
        schema: z.number(),
      }),
    },
  }),

  errorTypes: projectsErrorTypes,

  successTypes: {
    title: "timesheetDelete.success.title" as const,
    description: "timesheetDelete.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { entryId: PROJECTS_EXAMPLE_IDS.entry } },
    responses: {
      default: { deletedId: PROJECTS_EXAMPLE_IDS.entry, hours: 3 },
    },
  },
});

export type TimesheetDeleteResponseOutput = typeof DELETE.types.ResponseOutput;

const definitions = { DELETE } as const;
export default definitions;
