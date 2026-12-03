import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Notificações",
  metaTitle: "Notificações: {{appName}}",
  description:
    "Tarefas concluídas, pagamentos de indicação e novidades da conta. Mais recentes primeiro.",
  unauthenticated: {
    title: "Entre para ver suas notificações",
    subtitle:
      "Tarefas em segundo plano concluídas e ganhos com indicações aparecem aqui.",
    logIn: "Entrar",
    signUp: "Criar conta",
  },
};
