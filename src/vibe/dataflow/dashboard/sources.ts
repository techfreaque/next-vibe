/**
 * What a figure source offers, read from its definition. The generator lists
 * every source with it, dashboards read names and shapes with it.
 */

import { z } from "zod";

import { getPreferredToolName } from "../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import type { SenseShape } from "../views/contracts/schema";
import { type FigurePlace, senseShapeOf } from "./fields";

/** An entry of `@/generated/dataflow/figure-sources`. */
export interface FigureSource {
  tool: string;
  path: readonly string[];
  /** Has figures of one company. */
  company: boolean;
  /** Has figures of the whole installation. */
  platform: boolean;
}

const figureFieldsSchema = z.record(
  z.string(),
  z.object({
    label: z.string().optional(),
    description: z.string().optional(),
    onlyOn: z.enum(["ownScreen", "platform"]).optional(),
    schema: z.instanceof(z.ZodType).optional(),
  }),
);

interface FigureField {
  figure: string;
  shape: SenseShape;
  label?: string;
  description?: string;
  onlyOn?: FigurePlace;
}

export function figureFieldsOf(endpoint: CreateApiEndpointAny): FigureField[] {
  const fields =
    "children" in endpoint.fields
      ? figureFieldsSchema.safeParse(endpoint.fields.children).data
      : undefined;
  return Object.entries(fields ?? {}).flatMap(
    ([figure, { schema, ...field }]) => {
      const shape = schema && senseShapeOf(schema);
      return shape ? [{ figure, shape, ...field }] : [];
    },
  );
}

const asksFor = (endpoint: CreateApiEndpointAny, name: string): boolean =>
  endpoint.requestSchema instanceof z.ZodObject &&
  Object.hasOwn(endpoint.requestSchema.shape, name);

/** The figures that fit on a dashboard of another area. */
export function foreignFigureFieldsOf(
  endpoint: CreateApiEndpointAny,
  withCompany: boolean,
): FigureField[] {
  const companySource = asksFor(endpoint, "companyId");
  return figureFieldsOf(endpoint).filter(({ onlyOn }) =>
    withCompany
      ? companySource && onlyOn === undefined
      : companySource
        ? onlyOn === "platform"
        : onlyOn !== "ownScreen",
  );
}

/**
 * The entry of a source whose figures fit on any dashboard. Nothing for an
 * endpoint that needs more than a company, figures and a range.
 */
export function figureSourceOf(
  endpoint: CreateApiEndpointAny,
): FigureSource | undefined {
  const { path } = endpoint;
  const now = new Date();
  const answers = (withCompany: boolean): boolean =>
    foreignFigureFieldsOf(endpoint, withCompany).length > 0 &&
    endpoint.requestSchema.safeParse({
      figures: ["figure"],
      range: { from: now, to: now },
      ...(withCompany ? { companyId: crypto.randomUUID() } : {}),
    }).success;
  if (
    !asksFor(endpoint, "figures") ||
    path.some((segment) => segment.startsWith("["))
  ) {
    return undefined;
  }
  const company = answers(true);
  const platform = answers(false);
  return company || platform
    ? {
        tool: getPreferredToolName(endpoint),
        path: [...path],
        company,
        platform,
      }
    : undefined;
}
