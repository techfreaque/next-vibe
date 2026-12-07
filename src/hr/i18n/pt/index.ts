import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Funcionários",
  enums: {
    employmentType: {
      fullTime: "Tempo integral",
      partTime: "Meio período",
      contractor: "Prestador de serviço",
      intern: "Estagiário",
    },
    timeOffUnit: {
      days: "Dias",
      hours: "Horas",
    },
    timeOffStatus: {
      draft: "Rascunho",
      submitted: "Aguardando aprovação",
      approved: "Aprovada",
      refused: "Recusada",
      cancelled: "Cancelada",
    },
  },
};
