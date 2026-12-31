import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Estado de la suscripción al boletín",
  titleShort: "Estado del boletín",
  description:
    "Muestra si recibes el boletín y si tu dirección está confirmada",
  category: "Boletín",
  tags: {
    status: "Estado",
  },
  response: {
    subscribed: "Suscrito",
    status: "Estado actual",
    confirmed: "Confirmado",
    confirmsAtOnce: "Se confirma sin enlace por correo",
    email: "Correo electrónico",
  },
  errors: {
    validation: {
      title: "Correo electrónico no válido",
      description: "Introduce una dirección de correo electrónico válida",
    },
    internal: {
      title: "Error interno",
      description:
        "Se produjo un error al comprobar el estado de la suscripción",
      detail: "No se pudo comprobar el estado de la suscripción: {{error}}",
    },
    unauthorized: {
      title: "Se requiere autenticación",
      description:
        "No tienes permiso para comprobar este estado de suscripción",
    },
    notFound: {
      title: "No encontrado",
      description:
        "No se encontró ninguna suscripción para este correo electrónico",
    },
  },
  success: {
    title: "Estado cargado",
    description: "Estado de suscripción al boletín cargado correctamente",
  },
};
