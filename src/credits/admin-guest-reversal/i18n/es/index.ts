import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Créditos", admin: "Administración" },
  title: "Revertir un cargo de invitado",
  description:
    "Devuelve un cargo de invitado a su asignación mensual original.",
  fields: {
    debitId: "ID del cargo",
    spendingLeadId: "ID del visitante que gastó los créditos",
    caseReference: "Referencia del caso",
  },
  submit: "Revertir cargo",
  result: {
    restored: "Créditos gratuitos restituidos",
    periodId: "Mes de la asignación",
    replayed: "El cargo ya se revirtió",
  },
  errors: {
    validation: {
      title: "Datos no válidos",
      description: "Comprueba los identificadores del cargo y del visitante.",
    },
    unauthorized: {
      title: "Sesión no iniciada",
      description:
        "Devuelve un cargo de invitado a su asignación mensual original.",
    },
    forbidden: {
      title: "Solo administradores",
      description:
        "Devuelve un cargo de invitado a su asignación mensual original.",
    },
    notFound: {
      title: "Cargo no encontrado",
      description: "Comprueba los identificadores del cargo y del visitante.",
    },
    conflict: {
      title: "El cargo no se puede revertir",
      description:
        "No se pudo verificar el monedero, la bolsa compartida o el mes activo originales.",
    },
    server: {
      title: "Error del servidor",
      description: "No se pudo revertir el cargo.",
    },
    network: {
      title: "Error de red",
      description: "La solicitud no llegó al servidor",
    },
    unknown: {
      title: "Error desconocido",
      description: "Algo falló de forma inesperada",
    },
    unsavedChanges: {
      title: "Cambios sin guardar",
      description: "Guarda o descarta primero tus cambios",
    },
  },
  success: {
    title: "Cargo revertido",
    description: "La reversión se guardó en el registro de auditoría.",
  },
};
