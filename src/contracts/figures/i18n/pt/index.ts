import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figures: {
    title: "Dados dos contratos",
    monthlyOutgoingCosts: "Custos mensais de fornecedores",
    description:
      "Compromissos mensais com fornecedores na moeda de cada contrato. Os contratos ativos e os rascunhos são apresentados em separado. Os contratos terminados ficam de fora.",
    active: "Contratos ativos",
    draft: "Rascunhos de contratos",
    activeMissing: "Ativos sem montante",
    draftMissing: "Rascunhos sem montante",
    range: "Período",
  },
};
