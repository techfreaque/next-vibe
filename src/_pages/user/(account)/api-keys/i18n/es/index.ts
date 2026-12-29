import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Claves API",
  metaTitle: "Claves API: {{appName}}",
  description:
    "Una clave, {{modelCount}} modelos de chat. Formatos OpenAI y Anthropic, facturados con tus créditos.",
  unauthenticated: {
    title: "Inicia sesión para gestionar tus claves API",
    subtitle:
      "Las claves pertenecen a tu cuenta. Inicia sesión, elige cualquier plan desde {{subPrice}} al mes y crea tu primera clave en segundos.",
    point1:
      "{{modelCount}} modelos de chat tras un endpoint compatible con OpenAI",
    point2:
      "Funciona en Claude Code, Codex, OpenCode, Cline y cualquier SDK de OpenAI",
    point3: "El mismo precio que en el chat. Sin factura API aparte.",
    logIn: "Iniciar sesión",
    signUp: "Crear cuenta",
    docs: "Leer primero la documentación de la API",
  },
};
