import {
  type SenseMetricDescriptor,
  senseMetricDescriptorSchema,
} from "next-vibe/dataflow/views/contracts/schema";
import { z } from "zod";

import { LeadDimension } from "../enum";
import { SEGMENT_KEYS } from "../filters";

const dimensions = Object.values(LeadDimension);

export const acquisitionSourceDescriptor: SenseMetricDescriptor = {
  id: "acquisition.report",
  version: 1,
  owner: "leads",
  capability: "pure-read",
  grain: "lead",
  timeBasis: "eventAt",
  aggregation: "sum",
  unit: { kind: "count" },
  dimensions,
  filters: SEGMENT_KEYS.map((id) => ({
    id,
    type: "text",
    nullable: true,
    filterOperators: ["equals"],
  })),
  views: ["scalar", "series", "groups"],
  granularities: ["day", "week", "month"],
  comparisons: ["none", "period"],
  timezones: ["UTC"],
  maxDays: 1500,
};

const metricKeySchema = z.enum([
  "visits",
  "humanVisits",
  "botVisits",
  "unknownVisits",
  "visitors",
  "humanLeads",
  "botLeads",
  "unknownLeads",
  "signups",
  "automatedSignups",
  "firstChats",
  "payers",
]);

export const acquisitionMetricBindingSchema = senseMetricDescriptorSchema
  .pick({
    id: true,
    grain: true,
    population: true,
    timeBasis: true,
    aggregation: true,
    unit: true,
    views: true,
    drill: true,
  })
  .extend({ key: metricKeySchema });

type MetricBinding = z.infer<typeof acquisitionMetricBindingSchema>;

const metricGrains: Pick<
  MetricBinding,
  "key" | "id" | "grain" | "timeBasis" | "aggregation"
>[] = [
  {
    key: "visits",
    id: "acquisition.visits",
    grain: "visit",
    timeBasis: "visitedAt",
    aggregation: "sum",
  },
  {
    key: "humanVisits",
    id: "acquisition.human-visits",
    grain: "visit",
    timeBasis: "visitedAt",
    aggregation: "sum",
  },
  {
    key: "botVisits",
    id: "acquisition.bot-visits",
    grain: "visit",
    timeBasis: "visitedAt",
    aggregation: "sum",
  },
  {
    key: "unknownVisits",
    id: "acquisition.unknown-visits",
    grain: "visit",
    timeBasis: "visitedAt",
    aggregation: "sum",
  },
  {
    key: "visitors",
    id: "acquisition.visitors",
    grain: "lead",
    timeBasis: "visitedAt",
    aggregation: "distinct",
  },
  {
    key: "humanLeads",
    id: "acquisition.human-leads",
    grain: "lead",
    timeBasis: "createdAt",
    aggregation: "sum",
  },
  {
    key: "botLeads",
    id: "acquisition.bot-leads",
    grain: "lead",
    timeBasis: "createdAt",
    aggregation: "sum",
  },
  {
    key: "unknownLeads",
    id: "acquisition.unknown-leads",
    grain: "lead",
    timeBasis: "createdAt",
    aggregation: "sum",
  },
  {
    key: "signups",
    id: "acquisition.signups",
    grain: "account",
    timeBasis: "accountCreatedAt",
    aggregation: "distinct",
  },
  {
    key: "automatedSignups",
    id: "acquisition.automated-signups",
    grain: "account",
    timeBasis: "accountCreatedAt",
    aggregation: "distinct",
  },
  {
    key: "firstChats",
    id: "acquisition.first-chats",
    grain: "person",
    timeBasis: "firstChatAt",
    aggregation: "distinct",
  },
  {
    key: "payers",
    id: "acquisition.payers",
    grain: "account",
    timeBasis: "firstPaidAt",
    aggregation: "distinct",
  },
];

export const acquisitionMetrics: MetricBinding[] = metricGrains.map(
  (metric) => ({
    ...metric,
    unit: { kind: "count" },
    population: metric.key === "signups" ? "allAccounts" : undefined,
    views:
      metric.key === "signups"
        ? ["scalar", "series", "records"]
        : metric.key === "unknownVisits" || metric.key === "unknownLeads"
          ? ["scalar"]
          : ["scalar", "series"],
    drill:
      metric.key === "signups"
        ? { target: "acquisition.signup-evidence", grain: "account" }
        : undefined,
  }),
);
