import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pagamentos",
  tags: {
    payment: "pagamento",
    admin: "Administração",
  },
  post: {
    title: "Configurar preços na Stripe",
    titleShort: "Preços na Stripe",
    description:
      "Crie os preços de todos os planos e pacotes de créditos na conta Stripe conectada, por moeda e idioma. A busca usa a chave de consulta, sem IDs de preço no .env. Você pode repetir a execução sem duplicar preços. A simulação mostra quais existem e quais faltam.",
    fields: {
      dryRun: {
        label: "Simulação",
        description: "Liste os preços sem criar nenhum",
      },
    },
    response: {
      dryRun: "Simulação",
      stripeMode: "Modo da Stripe",
      existing: "Já existentes",
      created: "Criados agora",
      missing: "Faltantes",
      prices: "Preços",
      lookupKey: "Chave de consulta",
      priceId: "ID do preço",
      productId: "ID do produto",
      amount: "Valor",
      status: "Status",
    },
    widget: {
      hint: "Execute uma vez por conta Stripe após mudar os preços. A finalização da compra também cria preços faltantes no primeiro uso.",
      submit: "Configurar preços",
      summary:
        "Stripe {{mode}}. Existentes: {{existing}}. Criados: {{created}}. Faltantes: {{missing}}.",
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
      description: "Só administradores podem gerenciar preços na Stripe",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    conflict: {
      title: "Conflito",
      description:
        "Os dados na Stripe mudaram durante a execução. Execute de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível configurar os preços na Stripe",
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
    notConfigured: "A Stripe não está configurada (falta STRIPE_SECRET_KEY)",
  },
  success: {
    title: "Pronto",
    description: "Preços da Stripe verificados",
  },
};
