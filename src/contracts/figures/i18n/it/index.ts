import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Dati dei contratti",
    monthlyOutgoingCosts: "Costi mensili dei fornitori",
    description:
      "Impegni mensili verso i fornitori nella valuta di ogni contratto. I contratti attivi e le bozze sono separati. I contratti conclusi sono esclusi.",
    active: "Contratti attivi",
    draft: "Bozze di contratto",
    activeMissing: "Attivi senza importo",
    draftMissing: "Bozze senza importo",
    range: "Periodo",
  },
};
