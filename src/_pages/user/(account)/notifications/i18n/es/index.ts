import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Notificaciones",
  metaTitle: "Notificaciones: {{appName}}",
  description:
    "Tareas completadas, pagos por referidos y novedades de tu cuenta. Las más recientes primero.",
  unauthenticated: {
    title: "Inicia sesión para ver tus notificaciones",
    subtitle:
      "Aquí aparecen tus tareas en segundo plano completadas y tus ganancias por referidos.",
    logIn: "Iniciar sesión",
    signUp: "Crear cuenta",
  },
};
