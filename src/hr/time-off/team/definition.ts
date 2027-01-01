/**
 * Who is there
 * GET: one week of the team, person by person and day by day: there, away,
 * asked for leave, public holiday or not scheduled, and the count of a day.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { TeamDayState, TeamDayStateDB } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  HR_EXAMPLE_IDS,
  hrAllowedRoles,
  hrDateSchema,
  hrErrorTypes,
} from "../../shared/definition-shared";
import { hrCompanyFilterField } from "../../shared/list-fields";
import { HR_TIME_OFF_TEAM_ALIAS } from "./constants";

const TeamWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.TimeOffTeamWidget })),
);

const teamDaySchema = z.object({
  date: z.iso.date(),
  state: z.enum(TeamDayStateDB),
  /** The kind of leave, in the viewer's language. */
  typeName: z.string().nullable(),
  /** Where a business trip goes. */
  destination: z.string().nullable(),
  /** Last day of that leave or trip. */
  until: z.iso.date().nullable(),
});
export type TeamDay = z.infer<typeof teamDaySchema>;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["hr", "time-off", "team"],
  aliases: [HR_TIME_OFF_TEAM_ALIAS],
  title: "team.title" as const,
  titleShort: "team.title" as const,
  description: "team.description" as const,
  category: "hr",
  subCategory: "HR: Time off",
  icon: "users" as const,
  tags: ["tags.hr" as const, "tags.timeOff" as const],
  allowedRoles: hrAllowedRoles,
  ui: { kind: "report", scope: "company" },

  fields: customWidgetObject({
    render: TeamWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: { ...hrCompanyFilterField, includeInCacheKey: true },
      day: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.DATE,
        label: "team.day.label" as const,
        description: "team.day.description" as const,
        includeInCacheKey: true,
        schema: hrDateSchema.optional(),
      }),
      departmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.departmentId.label" as const,
        emptyLabel: "widget.allDepartments" as const,
        includeInCacheKey: true,
        schema: z.uuid().optional(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../department/list/definition")).default.GET,
        labelField: "name",
      }),

      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.selectedCompanyId" as const,
        hidden: true,
        schema: z.string().nullable(),
      }),
      dayApplied: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "team.day.label" as const,
        schema: z.iso.date(),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "team.title" as const,
        schema: z.string(),
      }),
      ownTeamOnly: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "figures.ownTeamOnly" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canWrite" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      canDecide: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "response.canDecide" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      people: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        columns: 12,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.GRID,
          columns: 12,
          usage: { response: true },
          children: {
            employeeId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.employeeId.label" as const,
              hidden: true,
              schema: z.uuid(),
            }),
            employeeName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.employeeId.label" as const,
              schema: z.string(),
            }),
            departmentName: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "fields.departmentId.label" as const,
              schema: z.string().nullable(),
            }),
            days: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "team.week" as const,
              schema: z.array(teamDaySchema),
            }),
          },
        }),
      }),
    },
  }),

  options: {
    formOptions: { autoSubmit: true, debounceMs: 100, persistForm: false },
  },

  errorTypes: hrErrorTypes,

  successTypes: {
    title: "team.success.title" as const,
    description: "team.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: HR_EXAMPLE_IDS.company,
        day: "2027-01-05",
      },
    },
    responses: {
      default: {
        selectedCompanyId: HR_EXAMPLE_IDS.company,
        dayApplied: "2027-01-05",
        summary: "Tue, 5 Jan: 0 of 1 are there, 1 away",
        ownTeamOnly: false,
        canWrite: true,
        canDecide: true,
        people: [
          {
            employeeId: HR_EXAMPLE_IDS.employee,
            employeeName: "Anna Weber",
            departmentName: "Logistics",
            days: [
              {
                date: "2027-01-05",
                state: TeamDayState.AWAY,
                typeName: "Paid leave",
                destination: null,
                until: "2027-01-08",
              },
            ],
          },
        ],
      },
    },
  },
});

export type TimeOffTeamRequestOutput = typeof GET.types.RequestOutput;
export type TimeOffTeamResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;
