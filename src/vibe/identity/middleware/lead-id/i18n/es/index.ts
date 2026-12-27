import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Herramientas de administración temporalmente no disponibles",
    description: "Vuelve a cargar la página en unos instantes.",
    reload: "Recargar la página",
  },
  pageRetry: {
    title: "La página está tardando más de lo normal",
    description: "Se volverá a cargar sola. No tienes que hacer nada.",
    reload: "Cargar ahora",
  },
  formNotSent: {
    title: "Tu formulario no se ha enviado",
    description:
      "La página aún no había terminado de cargar. Vuelve atrás para recuperar lo que escribiste, o recarga la página y rellena el formulario de nuevo.",
    reload: "Recargar la página",
  },
};
