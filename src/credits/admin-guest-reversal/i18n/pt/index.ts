import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { credits: "Créditos", admin: "Administração" },
  title: "Reverter débito de visitante",
  description: "Devolva um débito de visitante à sua cota mensal original.",
  fields: {
    debitId: "ID do débito",
    spendingLeadId: "ID do visitante que gastou os créditos",
    caseReference: "Referência do caso",
  },
  submit: "Reverter débito",
  result: {
    restored: "Créditos gratuitos devolvidos",
    periodId: "Mês da cota",
    replayed: "Débito já revertido",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Verifique os IDs do débito e do visitante.",
    },
    unauthorized: {
      title: "Sem login",
      description: "Devolva um débito de visitante à sua cota mensal original.",
    },
    forbidden: {
      title: "Só para admins",
      description: "Devolva um débito de visitante à sua cota mensal original.",
    },
    notFound: {
      title: "Débito não encontrado",
      description: "Verifique os IDs do débito e do visitante.",
    },
    conflict: {
      title: "O débito não pode ser revertido",
      description:
        "Não foi possível verificar a carteira de visitante, a cota compartilhada ou o mês ativo originais.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível reverter o débito.",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado de forma inesperada",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
  },
  success: {
    title: "Débito revertido",
    description: "A reversão foi registrada no log de auditoria.",
  },
};
