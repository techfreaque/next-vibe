import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Risco de pagamentos anteriores",
    titleShort: "Risco de pagamentos",
    description:
      "Avalia os pagamentos anteriores com cartão pela Whop de acordo com as regras atuais.",
    tag: "Pagamentos",
    submit: "Avaliar um lote",
    fields: {
      limit: {
        label: "Tamanho do lote",
        description: "Número máximo de pagamentos por execução",
      },
    },
    response: {
      rulesVersion: "Versão das regras",
      scored: "Avaliados nesta execução",
      remaining: "Restantes",
      low: "Baixo",
      highUnclear: "Verificação de identidade",
      clear: "Risco evidente",
    },
    errors: {
      unauthorized: {
        title: "É necessário iniciar sessão",
        description: "Inicie sessão como administrador.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "São necessárias permissões de administrador.",
      },
      server: {
        title: "Falha na avaliação",
        description:
          "Não foi possível concluir a avaliação do risco dos pagamentos.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Execute o lote novamente.",
      },
      validation: {
        title: "Dados inválidos",
        description: "Verifique o tamanho do lote.",
      },
    },
    success: {
      title: "Lote concluído",
      description:
        "As avaliações de risco dos pagamentos anteriores estão prontas para análise.",
    },
  },
  task: {
    name: "Risco de pagamentos anteriores",
    description:
      "Avalia os pagamentos anteriores com cartão pela Whop de acordo com as regras atuais.",
  },
};
