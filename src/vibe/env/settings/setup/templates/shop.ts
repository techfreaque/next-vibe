import type { SetupTemplate } from "./types";

export const template = {
  id: "shop",
  modules: ["ai", "pointOfSale", "stock", "purchasing", "bank", "accounting"],
  firstTool: "products/catalog/create",
} as const satisfies SetupTemplate;
