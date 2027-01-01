/** The built-in charts of accounts and their posting rules. */

import type { ChartTemplate } from "@/tax/compliance/profiles";

import { atNodes } from "./at";
import { datevPosting, skr03Nodes, skr04Nodes } from "./datev";
import { deNodes } from "./de";
import { skNodes } from "./sk";
import { standardNodes } from "./standard";
import type { ChartPosting, TemplateNodeDef } from "./types";

export const TEMPLATE_NODES: Record<ChartTemplate, readonly TemplateNodeDef[]> =
  {
    AT: atNodes,
    DE: deNodes,
    DE_SKR03: skr03Nodes,
    DE_SKR04: skr04Nodes,
    SK: skNodes,
    XX: standardNodes,
  };

/** Charts without an entry post by account type, lowest code first. */
export const CHART_POSTING: Partial<Record<ChartTemplate, ChartPosting>> =
  datevPosting;
