import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamentos",
  tags: {
    payment: "pagamento",
    admin: "Administração",
  },
  post: {
    title: "Sincronizar catálogo da Whop",
    titleShort: "Catálogo da Whop",
    description:
      "Crie todos os planos e pacotes de créditos na conta Whop conectada. Cada plano tem um produto e cada combinação de período, moeda e preço tem uma variante. A busca usa a nossa chave nos metadados. Você pode repetir a execução sem duplicar itens. A simulação mostra o que existe e o que falta.",
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Liste as variantes sem criar nenhuma",
      },
    },
    response: {
      dryRun: "Simulação",
      environment: "Ambiente da Whop",
      accountId: "Conta da Whop",
      existing: "Já existentes",
      created: "Criados agora",
      missing: "Faltantes",
      variants: "Variantes",
      key: "Chave",
      variantId: "ID da variante",
      productId: "Produto na Whop",
      amount: "Valor",
      status: "Status",
      purchaseUrl: "Link de compra",
    },
    widget: {
      hint: "Execute uma vez por conta Whop após mudar os preços. A finalização da compra também cria variantes faltantes no primeiro uso.",
      submit: "Sincronizar catálogo",
      summary:
        "Whop {{environment}} ({{accountId}}). Existentes: {{existing}}. Criadas: {{created}}. Faltantes: {{missing}}.",
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira a solicitação",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre com uma conta de administrador",
    },
    forbidden: {
      title: "Só para administradores",
      description: "Só administradores podem sincronizar o catálogo da Whop",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description:
        "Os dados na Whop mudaram durante a execução. Execute de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível sincronizar o catálogo da Whop",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro",
    },
    notConfigured:
      "A Whop não está configurada (falta a chave de API do WHOP_ENVIRONMENT ativo)",
    syncFailed:
      "Falha na sincronização do catálogo da Whop. Detalhes: {{error}}",
  },
  success: {
    title: "Pronto",
    description: "Catálogo da Whop verificado",
  },
};
