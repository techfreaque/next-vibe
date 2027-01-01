/** The built-in chart of accounts of each country profile. */

import type { ProfileCountry } from "@/tax/compliance/profiles";

import { atNodes } from "./at";
import { deNodes } from "./de";
import { skNodes } from "./sk";
import { standardNodes } from "./standard";
import type { TemplateNodeDef } from "./types";

export const TEMPLATE_NODES: Record<
  ProfileCountry,
  readonly TemplateNodeDef[]
> = {
  AT: atNodes,
  DE: deNodes,
  SK: skNodes,
  XX: standardNodes,
};
