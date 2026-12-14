import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Agente em segundo plano",
  description:
    "Escolha a conversa principal, programe uma instrução recorrente ou coloque uma tarefa cadastrada na fila.",
  setup: "Configuração",
  setupDescription: "No campo action, informe main, schedule ou job.",
  threadId: "ID da conversa",
  scheduleId: "ID do agendamento",
  executionId: "ID da execução",
  failure: "Falha na configuração",
  failureDescription:
    "Verifique a configuração e o acesso à conversa selecionada.",
  saved: "Salvo",
  savedDescription: "As configurações do agente em segundo plano foram salvas.",
} satisfies typeof enTranslations;
