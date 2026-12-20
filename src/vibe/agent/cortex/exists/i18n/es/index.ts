/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Comprobar archivos de Cortex",
    description:
      "Comprueba qué archivos puedes abrir con las rutas de Cortex indicadas.",
    paths: "Rutas de los archivos",
    submit: "Comprobar archivos",
    available: "Disponible",
    unavailable: "Archivo no disponible",
    success: {
      title: "Comprobación finalizada",
      description: "Cortex comprobó todas las rutas.",
    },
    errors: {
      validation: {
        title: "Mala entrada",
        description: "Revisa la ruta",
      },
      network: {
        title: "Sin conexión",
        description: "No puede llegar al servidor",
      },
      unauthorized: {
        title: "No está atrapado.",
        description: "Inicia sesión primero",
      },
      forbidden: {
        title: "No hay acceso",
        description: "No puedes leer esto.",
      },
      notFound: {
        title: "No encontrado",
        description: "No hay nada en esta ruta",
      },
      server: {
        title: "Error del servidor",
        description: "Algo rompió.",
      },
      unknown: {
        title: "Error",
        description: "Algo salió mal",
      },
      unsavedChanges: {
        title: "Cambios sin guardar",
        description: "Guardar o descartar primero",
      },
      conflict: {
        title: "Conflicto",
        description: "Desigualdad de la versión",
      },
    },
  },
};
