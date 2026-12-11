import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    planStatus: {
      planned: "Geplant",
      overdue: "Überfällig",
      held: "Zurückgestellt",
      inBatch: "Im Zahlungslauf",
    },
    dateSource: {
      dueDate: "Fälligkeit",
      discount: "Skontofrist",
      manual: "Manuell gesetzt",
      billDate: "Rechnungsdatum",
    },
  },
};
