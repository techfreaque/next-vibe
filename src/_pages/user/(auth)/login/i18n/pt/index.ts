import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Entrar: {{appName}}",
    description: "Entre na sua conta do {{appName}}",
    category: "Autenticação",
    imageAlt: "Entrar",
    keywords: "entrar, login, conta, {{appName}}",
    ogTitle: "Entre no {{appName}}",
    ogDescription: "Acesse sua conta do {{appName}}",
    twitterTitle: "Entre no {{appName}}",
    twitterDescription: "Acesse sua conta e suas conversas",
  },
  installer: {
    title: "Entre na sua cópia",
    body: "Use o login de admin que você criou no instalador. Seu e-mail já está preenchido.",
  },
  errors: {
    failedToLoadBrowserIdentity:
      "Não foi possível carregar a identidade do navegador. Atualize a página.",
  },
};
