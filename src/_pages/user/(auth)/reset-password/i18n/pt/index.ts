import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    unknown: "Ocorreu um erro desconhecido",
    title: "Erro",
  },
  meta: {
    passwordReset: {
      title: "Redefinir senha: {{appName}}",
      description: "Redefina a senha da sua conta {{appName}}",
      category: "Autenticação",
      imageAlt: "Redefinição de senha",
      keywords: "redefinir senha, esqueci a senha, {{appName}}",
    },
  },
  auth: {
    resetPassword: {
      errors: {
        loadingError:
          "Não foi possível carregar o formulário de redefinição de senha",
      },
    },
  },
};
