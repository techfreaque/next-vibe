export const DEMO_STOCK_SKU = "STAND-01";
export const DEMO_SUBSCRIPTION_SKU = "STUDIO-MONTH";
export const DEMO_CREDIT_PACK_SKU = "STUDIO-CREDITS-100";

export type DemoCategoryKey = "design" | "print" | "merch" | "digital";

/** Category names; `legacyName` is renamed in place so old demo data moves. */
export const DEMO_CATEGORIES: {
  key: DemoCategoryKey;
  name: string;
  legacyName?: string;
}[] = [
  { key: "design", name: "Design services", legacyName: "Services" },
  { key: "print", name: "Print products" },
  { key: "merch", name: "Merchandise", legacyName: "Physical Goods" },
  { key: "digital", name: "Digital products", legacyName: "Digital Products" },
];

export interface DemoProduct {
  sku: string;
  name: string;
  description?: string;
  kind: "service" | "stock" | "digital";
  category: DemoCategoryKey;
  /** Net sales price in EUR. */
  price: number;
  /** Purchase / production cost per unit in EUR (stock items only). */
  cost?: number;
  unit: string;
  taxRate: number;
}

/**
 * The demo studio's catalog: a small Berlin design and print studio.
 * Stock items carry a cost the inventory seed uses as unit cost.
 */
export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    sku: "CONSULT-1H",
    name: "Design consulting, per hour",
    kind: "service",
    category: "design",
    price: 150,
    unit: "hour",
    taxRate: 0.19,
  },
  {
    sku: "DES-HOUR",
    name: "Graphic design, per hour",
    description: "Layout, typesetting and artwork preparation.",
    kind: "service",
    category: "design",
    price: 95,
    unit: "hour",
    taxRate: 0.19,
  },
  {
    sku: "DES-LOGO",
    name: "Logo design package",
    description:
      "Three directions, two revision rounds, files for print and web.",
    kind: "service",
    category: "design",
    price: 1450,
    unit: "package",
    taxRate: 0.19,
  },
  {
    sku: "DES-RETOUCH",
    name: "Photo retouching, per image",
    kind: "service",
    category: "design",
    price: 18,
    unit: "image",
    taxRate: 0.19,
  },
  {
    sku: "PRT-BC500",
    name: "Business cards, 500 pcs",
    description: "350 g matte, printed both sides.",
    kind: "stock",
    category: "print",
    price: 49,
    cost: 14,
    unit: "box",
    taxRate: 0.19,
  },
  {
    sku: "PRT-FLY-A5",
    name: "Flyers A5, 1,000 pcs",
    kind: "stock",
    category: "print",
    price: 89,
    cost: 31,
    unit: "pack",
    taxRate: 0.19,
  },
  {
    sku: "PRT-POS-A2",
    name: "Art print poster A2",
    description: "Berlin skyline, 200 g matte.",
    kind: "stock",
    category: "print",
    price: 14.9,
    cost: 3.8,
    unit: "piece",
    taxRate: 0.19,
  },
  {
    sku: "PRT-CARDS",
    name: "Greeting card set, 10 pcs",
    kind: "stock",
    category: "print",
    price: 19.9,
    cost: 6.2,
    unit: "set",
    taxRate: 0.19,
  },
  {
    sku: "PRT-NOTE-A5",
    name: "Notebook A5, dotted",
    kind: "stock",
    category: "print",
    price: 16.5,
    cost: 5.4,
    unit: "piece",
    taxRate: 0.19,
  },
  {
    sku: "PRT-SKETCHBOOK",
    name: "Berlin sketchbook (book)",
    description: "96 pages of studio drawings. Books carry 7 % VAT.",
    kind: "stock",
    category: "print",
    price: 24,
    cost: 9.5,
    unit: "piece",
    taxRate: 0.07,
  },
  {
    sku: DEMO_STOCK_SKU,
    name: "Laptop Stand",
    description: "Aluminium, engraved with the studio logo.",
    kind: "stock",
    category: "merch",
    price: 49.99,
    cost: 24,
    unit: "piece",
    taxRate: 0.19,
  },
  {
    sku: "MER-TOTE",
    name: "Tote bag, screen printed",
    kind: "stock",
    category: "merch",
    price: 18,
    cost: 6.5,
    unit: "piece",
    taxRate: 0.19,
  },
  {
    sku: "MER-MUG",
    name: "Studio mug",
    kind: "stock",
    category: "merch",
    price: 14.5,
    cost: 4.9,
    unit: "piece",
    taxRate: 0.19,
  },
  {
    sku: "MER-STICKERS",
    name: "Sticker pack, 12 pcs",
    kind: "stock",
    category: "merch",
    price: 6.9,
    cost: 1.6,
    unit: "pack",
    taxRate: 0.19,
  },
  {
    sku: "TMPL-PACK-01",
    name: "Design Template Pack",
    kind: "digital",
    category: "digital",
    price: 29,
    unit: "license",
    taxRate: 0.19,
  },
  {
    sku: DEMO_SUBSCRIPTION_SKU,
    name: "Studio Monthly Membership",
    kind: "service",
    category: "digital",
    price: 39,
    unit: "month",
    taxRate: 0.19,
  },
  {
    sku: DEMO_CREDIT_PACK_SKU,
    name: "Studio Credits, 100 Pack",
    kind: "digital",
    category: "digital",
    price: 15,
    unit: "pack",
    taxRate: 0.19,
  },
];

export function findDemoProduct(sku: string): DemoProduct | undefined {
  return DEMO_PRODUCTS.find((product) => product.sku === sku);
}
