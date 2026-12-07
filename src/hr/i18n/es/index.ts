import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Empleados",
  enums: {
    employmentType: {
      fullTime: "Jornada completa",
      partTime: "Media jornada",
      contractor: "Autónomo externo",
      intern: "En prácticas",
    },
    timeOffUnit: {
      days: "Días",
      hours: "Horas",
    },
    timeOffStatus: {
      draft: "Borrador",
      submitted: "Pendiente de aprobación",
      approved: "Aprobada",
      refused: "Rechazada",
      cancelled: "Cancelada",
    },
  },
};
