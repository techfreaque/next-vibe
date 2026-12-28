import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { z } from "zod";

import type {
  SenseColumn,
  SenseFilter,
  SenseMetricDescriptor,
  SenseQuery,
} from "../contracts/schema";
import {
  senseMetricDescriptorSchema,
  senseQuerySchema,
} from "../contracts/schema";

export interface MetricActor {
  user: JwtPayloadType;
  platform: Platform;
  instanceId?: string;
  companyId?: string;
}

export interface MetricDefinition<TInput, TResult> {
  descriptor: SenseMetricDescriptor;
  input: z.ZodType<TInput>;
  result: z.ZodType<TResult>;
  /** Must authorize the caller's current identity and scope on each read. */
  canRead: (actor: MetricActor) => boolean | Promise<boolean>;
  read: (
    input: TInput,
    query: SenseQuery,
    actor: MetricActor,
  ) => Promise<ResponseType<TResult>>;
}

export interface MetricErrors {
  invalid: () => ResponseType<never>;
  forbidden: () => ResponseType<never>;
  invalidResult: () => ResponseType<never>;
}

function matchesFilter(column: SenseColumn, filter: SenseFilter): boolean {
  if (
    column.id !== filter.column ||
    !column.filterOperators?.includes(filter.operator)
  ) {
    return false;
  }
  if (filter.operator === "isNull" || filter.value === null) {
    return column.nullable;
  }
  if (column.type === "decimal") {
    return (
      typeof filter.value === "string" && /^-?\d+(?:\.\d+)?$/.test(filter.value)
    );
  }
  if (column.type === "timestamp") {
    return (
      typeof filter.value === "string" &&
      Number.isFinite(Date.parse(filter.value))
    );
  }
  return (
    typeof filter.value ===
    (column.type === "text" || column.type === "status"
      ? "string"
      : column.type)
  );
}

/** Calls a statically supplied pure adapter with the calling identity. */
export async function readSenseMetric<TInput, TResult>(
  definition: MetricDefinition<TInput, TResult>,
  actor: MetricActor,
  query: SenseQuery,
  rawInput: TInput,
  errors: MetricErrors,
): Promise<ResponseType<TResult>> {
  if (!(await definition.canRead(actor))) {
    return errors.forbidden();
  }

  if (!senseMetricDescriptorSchema.safeParse(definition.descriptor).success) {
    return errors.invalidResult();
  }
  const parsed = senseQuerySchema.safeParse(query);
  const input = definition.input.safeParse(rawInput);
  if (!parsed.success || !input.success) {
    return errors.invalid();
  }
  const { range, comparison, dimension, filters, granularity, timezone } =
    parsed.data;
  const { descriptor } = definition;
  const appliedFilters =
    comparison.kind === "segment"
      ? [...filters, ...comparison.filters]
      : filters;
  const maxMs = descriptor.maxDays * 86_400_000;
  if (
    Date.parse(range.to) - Date.parse(range.from) > maxMs ||
    (comparison.kind === "period" &&
      Date.parse(comparison.range.to) - Date.parse(comparison.range.from) >
        maxMs) ||
    (dimension !== undefined && !descriptor.dimensions.includes(dimension)) ||
    (descriptor.granularities !== undefined &&
      !descriptor.granularities.includes(granularity)) ||
    (descriptor.comparisons !== undefined &&
      !descriptor.comparisons.includes(comparison.kind)) ||
    (descriptor.timezones !== undefined &&
      !descriptor.timezones.includes(timezone)) ||
    appliedFilters.some(
      (filter) =>
        !descriptor.filters?.some((column) => matchesFilter(column, filter)),
    )
  ) {
    return errors.invalid();
  }

  const result = await definition.read(input.data, parsed.data, actor);
  if (!result.success) {
    return result;
  }

  const validated = definition.result.safeParse(result.data);
  return validated.success
    ? { ...result, data: validated.data }
    : errors.invalidResult();
}
