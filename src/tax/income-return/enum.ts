import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: Taxpayer, options: taxpayerOptions } = createEnumOptions(
  scopedTranslation,
  {
    CORPORATION: "taxpayer.corporation",
    SELF: "taxpayer.self",
  },
);
export const taxpayers = [Taxpayer.CORPORATION, Taxpayer.SELF] as const;

export const { enum: ReturnKind, options: returnKindOptions } =
  createEnumOptions(scopedTranslation, {
    ORIGINAL: "kind.original",
    CORRECTIVE: "kind.corrective",
    SUPPLEMENTARY: "kind.supplementary",
  });
export const returnKinds = [
  ReturnKind.ORIGINAL,
  ReturnKind.CORRECTIVE,
  ReturnKind.SUPPLEMENTARY,
] as const;
