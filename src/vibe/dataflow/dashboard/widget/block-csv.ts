import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { SenseResult, SenseUnit } from "../../views/contracts/schema";
import { csvDocument } from "../../views/table/csv";
import type { SenseCell } from "../../views/table/schema";
import { scopedTranslation } from "../i18n";
import { cellUnit, isNumeric, largest, readableUnit } from "./format";

type Value = number | string | null | undefined;

/** The result of a block as people read it: euros, percent and hours. */
export function blockCsv(
  result: SenseResult,
  heading: string,
  locale: CountryLanguage,
): string {
  return csvDocument(table(result, heading, locale));
}

const named = (label: string, name: string | undefined): string =>
  name ? `${label} (${name})` : label;

function table(
  result: SenseResult,
  heading: string,
  locale: CountryLanguage,
): SenseCell[][] {
  const { t } = scopedTranslation.scopedT(locale);
  const amount = (value: Value, unit: SenseUnit | undefined): SenseCell[] => {
    const { scale, name } = readableUnit(unit, Number(value ?? 0), locale);
    return [shown(value, scale), name ?? null];
  };
  switch (result.kind) {
    case "scalar": {
      const { unit, current, baseline, more = [] } = result;
      const { scale } = readableUnit(unit, Number(current.value ?? 0), locale);
      return [
        [
          t("csv.figure"),
          t("csv.value"),
          t("csv.unit"),
          ...(baseline ? [t("csv.before")] : []),
        ],
        [
          heading,
          ...amount(current.value, unit),
          ...(baseline ? [shown(baseline.value, scale)] : []),
        ],
        ...more.map((further) => [
          heading,
          ...amount(further.value, further.unit),
          ...(baseline ? [null] : []),
        ]),
      ];
    }
    case "goal": {
      const { scale } = readableUnit(result.unit, result.current, locale);
      return [
        [t("csv.figure"), t("csv.value"), t("csv.unit"), t("csv.target")],
        [
          heading,
          ...amount(result.current, result.unit),
          shown(result.target, scale),
        ],
      ];
    }
    case "series": {
      const lines = result.lines.map(({ label, unit, points }) => ({
        label,
        ...readableUnit(
          unit,
          largest(points.map(({ value }) => value)),
          locale,
        ),
        values: new Map(points.map(({ at, value }) => [at, value])),
      }));
      const times = [
        ...new Set(lines.flatMap(({ values }) => [...values.keys()])),
      ].toSorted();
      return [
        [
          t("view.period"),
          ...lines.map(({ label, name }) => named(label, name)),
        ],
        ...times.map((at) => [
          result.granularity === "hour" ? at : at.slice(0, 10),
          ...lines.map(({ values, scale }) => shown(values.get(at), scale)),
        ]),
      ];
    }
    case "groups":
    case "records": {
      const columns = result.columns.map((column) => ({
        column,
        ...readableUnit(
          isNumeric(column) ? column.unit : undefined,
          largest(
            result.rows.map(({ cells }) => {
              const value = cells[column.id];
              return typeof value === "boolean" ? null : value;
            }),
          ),
          locale,
        ),
      }));
      return [
        columns.map(({ column, name }) =>
          named(
            column.label || column.id,
            column.currencyColumn ? undefined : name,
          ),
        ),
        ...result.rows.map((row) =>
          columns.map(({ column, scale }) => {
            const value = row.cells[column.id] ?? null;
            if (!isNumeric(column) || typeof value === "boolean") {
              return value;
            }
            return shown(
              value,
              column.currencyColumn
                ? readableUnit(cellUnit(column, row), 0, locale).scale
                : scale,
            );
          }),
        ),
      ];
    }
    case "funnel":
      return [
        [t("csv.step"), t("csv.value")],
        ...result.steps.map(({ label, value }) => [label, value]),
      ];
    case "cohort": {
      const { scale, name } = readableUnit(
        result.unit,
        largest(result.rows.flatMap(({ values }) => values)),
        locale,
      );
      return [
        [
          t("view.period"),
          t("view.size"),
          ...result.columns.map((label) => named(label, name)),
        ],
        ...result.rows.map(({ label, size, values }) => [
          label,
          size,
          ...values.map((value) => shown(value, scale)),
        ]),
      ];
    }
    default:
      return [
        [t("csv.figure"), t("csv.state"), t("csv.detail")],
        ...result.items.map(({ label, state, detail }) => [
          label,
          t(`view.states.${state}`),
          detail ?? null,
        ]),
      ];
  }
}

/** Text amounts stay letter by letter, numbers lose the noise of adding decimals. */
function shown(value: Value, scale: number): number | string | null {
  if (value === null || value === undefined) {
    return null;
  }
  return (scale === 1 && typeof value === "string") ||
    Number.isNaN(Number(value))
    ? value
    : Number((Number(value) / scale).toPrecision(12));
}
