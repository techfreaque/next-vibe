import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Produtos",
  tags: {
    products: "produtos",
    admin: "admin",
  },
  post: {
    title: "Levar planos e pacotes ao catálogo",
    titleShort: "Sincronizar planos",
    description:
      "Grava cada plano e pacote de créditos da tabela de preços no catálogo de produtos, com um preço por moeda. Itens descontinuados são desativados. Roda todo dia.",
    response: {
      companies: "Empresas",
      created: "Produtos criados",
      updated: "Produtos atualizados",
      prices: "Preços gravados",
      deactivated: "Desativados",
    },
    widget: {
      hint: "Roda sozinho todo dia. Rodar à mão é seguro: as linhas são casadas pelo SKU e nunca duplicadas.",
      submit: "Sincronizar agora",
      summary:
        "{{companies}} empresas, {{created}} criados, {{updated}} atualizados, {{prices}} preços, {{deactivated}} desativados",
    },
  },
  catalog: {
    monthly: "{{name}} (mensal)",
    yearly: "{{name}} (anual)",
    oneTime: "{{name}}",
    descMonthly: "{{credits}} créditos por mês, cobrança mensal.",
    descYearly: "{{credits}} créditos por mês, cobrança anual.",
    descOneTime: "{{credits}} créditos, recarga avulsa para assinantes.",
  },
  task: {
    description:
      "Mantém o catálogo de produtos igual aos preços de planos e pacotes",
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira a requisição",
    },
    unauthorized: {
      title: "Sem login",
      description: "Entre como admin",
    },
    forbidden: {
      title: "Só admins",
      description: "Só admins podem sincronizar o catálogo de planos",
    },
    notFound: {
      title: "Não encontrado",
      description: "Registro não encontrado",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram, rode de novo",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível sincronizar o catálogo de planos",
    },
    network: {
      title: "Erro de rede",
      description: "A requisição não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado deu errado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte antes",
    },
  },
  success: {
    title: "Sincronizado",
    description: "O catálogo de planos está em dia",
  },
};
