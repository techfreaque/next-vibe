import type { WidgetData } from "../../../core/utils/json";

export type ResourceRecord = Record<string, WidgetData>;

export function readResourceRecord(
  value: WidgetData,
): ResourceRecord | undefined {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date)
    ? value
    : undefined;
}

function ownField(record: ResourceRecord | undefined, key: string): WidgetData {
  return record && Object.hasOwn(record, key) ? record[key] : undefined;
}

/** Reads a field or a "container.field" path, as resource views declare them. */
export function readResourceField(
  record: ResourceRecord | undefined,
  key: string,
): WidgetData {
  const [head = "", ...rest] = key.split(".");
  let value = ownField(record, head);
  for (const segment of rest) {
    value = ownField(readResourceRecord(value), segment);
  }
  return value;
}

/** Copy of the record with a field or "container.field" path set. */
export function writeResourceField(
  record: ResourceRecord,
  key: string,
  value: WidgetData,
): ResourceRecord {
  const [head = "", ...rest] = key.split(".");
  if (rest.length === 0) {
    return { ...record, [head]: value };
  }
  return {
    ...record,
    [head]: writeResourceField(
      readResourceRecord(ownField(record, head)) ?? {},
      rest.join("."),
      value,
    ),
  };
}

export function readResourceRows(
  data: WidgetData,
  rowsKey: string,
  identityKey: string,
): readonly { id: string; row: ResourceRecord }[] | undefined {
  const values = readResourceField(readResourceRecord(data), rowsKey);
  if (!Array.isArray(values)) {
    return undefined;
  }
  const rows: { id: string; row: ResourceRecord }[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const row = readResourceRecord(value);
    const identity = readResourceField(row, identityKey);
    const id =
      typeof identity === "number" && Number.isFinite(identity)
        ? String(identity)
        : typeof identity === "string" && identity.trim().length > 0
          ? identity
          : undefined;
    if (!row || !id || seen.has(id)) {
      return undefined;
    }
    rows.push({ id, row });
    seen.add(id);
  }
  return rows;
}

/**
 * A readable name for an id filter value. The response can identify the
 * selection even when no rows match (`selectedWarehouseId` and
 * `selectedWarehouseName`), otherwise a matching row supplies its name.
 */
export function resourceIdLabel(
  key: string,
  value: WidgetData,
  rows: readonly { row: ResourceRecord }[],
  response?: ResourceRecord,
): string | undefined {
  const field = key.split(".").at(-1) ?? key;
  if (typeof value !== "string" || !/^[A-Za-z_][A-Za-z0-9_]*Id$/u.test(field)) {
    return undefined;
  }
  const base = field.slice(0, -2);
  const selectedBase = `selected${base.charAt(0).toUpperCase()}${base.slice(1)}`;
  const selectedName = ownField(response, `${selectedBase}Name`);
  if (
    ownField(response, `${selectedBase}Id`) === value &&
    typeof selectedName === "string" &&
    selectedName.trim() !== ""
  ) {
    return selectedName;
  }
  for (const { row } of rows) {
    if (row[field] !== value) {
      continue;
    }
    for (const candidate of [`${base}Name`, `${base}Title`, base]) {
      const label = row[candidate];
      if (typeof label === "string" && label.trim() !== "") {
        return label;
      }
    }
  }
  return undefined;
}

export function validCount(value: WidgetData): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}

export function resourceCalendarDay(
  value: WidgetData,
  calendar: { basis: "date" } | { basis: "instant"; timezone: string },
): string | undefined {
  if (calendar.basis === "date" && typeof value === "string") {
    const day = value.slice(0, 10);
    if (
      !/^\d{4}-\d{2}-\d{2}$/u.test(day) ||
      (value !== day && !value.startsWith(`${day}T`))
    ) {
      return undefined;
    }
    const parsed = new Date(`${day}T00:00:00.000Z`);
    return Number.isFinite(parsed.getTime()) &&
      parsed.toISOString().startsWith(day)
      ? day
      : undefined;
  }
  if (typeof value !== "string" && !(value instanceof Date)) {
    return undefined;
  }
  if (typeof value === "string" && !/(?:Z|[+-]\d{2}:\d{2})$/iu.test(value)) {
    return undefined;
  }
  const instant = new Date(value);
  if (!Number.isFinite(instant.getTime())) {
    return undefined;
  }
  if (calendar.basis === "date") {
    return instant.toISOString().slice(0, 10);
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    calendar: "gregory",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: calendar.timezone,
  }).formatToParts(instant);
  const part = (type: Intl.DateTimeFormatPartTypes): string | undefined =>
    parts.find((piece) => piece.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export type ResourceCountMeasure =
  | { kind: "count" }
  | { kind: "sum"; field: string; unit: "count" };
export type ResourceAggregateGroup = {
  key: string;
  value: WidgetData;
  values: readonly number[];
};

/** Each measure uses its own maximum and retains source group order. */
export function resourceMeasureBars(
  groups: readonly ResourceAggregateGroup[],
  index: number,
): {
  maximum: number;
  bars: readonly {
    key: string;
    labelValue: WidgetData;
    value: number;
    percent: number;
  }[];
} {
  const values = groups.map((group) => group.values[index] ?? 0);
  const maximum = values.reduce(
    (highest, value) => Math.max(highest, value),
    0,
  );
  return {
    maximum,
    bars: groups.map((group, position) => {
      const value = values[position] ?? 0;
      return {
        key: group.key,
        labelValue: group.value,
        value,
        percent: maximum > 0 ? (value / maximum) * 100 : 0,
      };
    }),
  };
}

/** Measures represent integer counts and are evaluated only for a complete population. */
export function completeResourceGroups(
  population: { kind: "complete"; max: number } | { kind: "page" },
  rows: readonly ResourceRecord[],
  dimension: string,
  measures: readonly ResourceCountMeasure[],
): readonly ResourceAggregateGroup[] | undefined {
  if (
    population.kind !== "complete" ||
    rows.length > population.max ||
    !measures.length
  ) {
    return undefined;
  }
  const groups = Map.groupBy(rows, (row) => {
    const value = readResourceField(row, dimension);
    return typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
      ? value
      : null;
  });
  const result: ResourceAggregateGroup[] = [];
  for (const [value, members] of groups) {
    const values: number[] = [];
    for (const measure of measures) {
      if (measure.kind === "count") {
        values.push(members.length);
        continue;
      }
      let total = 0;
      for (const row of members) {
        const count = validCount(readResourceField(row, measure.field));
        if (count === undefined || !Number.isSafeInteger(total + count)) {
          return undefined;
        }
        total += count;
      }
      values.push(total);
    }
    result.push({ key: JSON.stringify(value), value, values });
  }
  return result;
}
