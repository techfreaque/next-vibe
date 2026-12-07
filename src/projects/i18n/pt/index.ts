import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Projetos",
  enums: {
    projectStatus: {
      active: "Ativo",
      onHold: "Pausado",
      done: "Concluído",
      cancelled: "Cancelado",
    },
    billingMode: {
      nonBillable: "Não faturável",
      timeAndMaterials: "Por hora",
      fixedPrice: "Preço fechado",
    },
    taskStatus: {
      todo: "A fazer",
      inProgress: "Em andamento",
      review: "Em revisão",
      done: "Concluída",
      cancelled: "Cancelada",
    },
  },
};
