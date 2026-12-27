import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Módulos",
  change: "Alterar módulo",
  description: "Escolha quais módulos ficam disponíveis nesta instalação.",
  loading: "Carregando módulos…",
  enabled: "Ativado",
  disabled: "Desativado",
  locked: "Todos os módulos estão disponíveis nesta instalação.",
  requiredBy: "Usado por {{names}}.",
  requires: "Requer {{names}}.",
  background:
    "O processamento de pagamentos, os lançamentos automáticos e as tarefas obrigatórias continuam em segundo plano.",
  changeOn: "Esta ação também ativa {{names}}.",
  changeOff: "Esta ação também desativa {{names}}.",
  apply: "Aplicar alteração",
  cancel: "Cancelar",
  reviewFirst: "Confira os módulos afetados e confirme a alteração.",
  changed: "As configurações dos módulos mudaram. Confira e tente novamente.",
  unavailable: "As configurações dos módulos estão indisponíveis.",
  denied:
    "O módulo {{module}} está desativado. Um administrador pode ativá-lo em Configurações > Módulos.",
  preview: "Revisar alteração",
  modules: {
    invoicing: {
      name: "Clientes e faturas",
      description:
        "Gerencie os cadastros de clientes, envie faturas e acompanhe valores em aberto.",
    },
    purchasing: {
      name: "Compras e despesas",
      description:
        "Crie pedidos de compra, registre contas de fornecedores e controle as despesas.",
    },
    accounting: {
      name: "Contabilidade e tributos",
      description:
        "Mantenha a escrituração, confira as demonstrações financeiras e prepare as declarações fiscais.",
    },
    bank: {
      name: "Banco",
      description:
        "Importe transações, faça a conciliação bancária e gerencie o caixa.",
    },
    stock: {
      name: "Estoque e produtos",
      description:
        "Organize os produtos, acompanhe os saldos e registre as movimentações de estoque.",
    },
    pointOfSale: {
      name: "Ponto de venda",
      description: "Receba pagamentos e registre vendas no caixa.",
    },
    projects: {
      name: "Projetos",
      description:
        "Planeje projetos, atribua tarefas e acompanhe o tempo de trabalho.",
    },
    people: {
      name: "Equipe",
      description:
        "Gerencie cadastros de funcionários, ausências e escalas de trabalho.",
    },
    assets: {
      name: "Ativos",
      description: "Mantenha o cadastro de bens e acompanhe a depreciação.",
    },
    sales: {
      name: "Vendas e contratos",
      description:
        "Acompanhe oportunidades de venda, contratos de clientes e comissões.",
    },
    marketing: {
      name: "Informativos e potenciais clientes",
      description:
        "Gerencie listas de e-mail, envie informativos e acompanhe potenciais clientes.",
    },
    support: {
      name: "Suporte e e-mail",
      description:
        "Responda a chamados de suporte e gerencie caixas de entrada compartilhadas.",
    },
    documents: {
      name: "Documentos",
      description: "Guarde e encontre os documentos da empresa.",
    },
    ai: {
      name: "Chat com IA",
      description:
        "Converse com a IA, configure assistentes e crie conteúdo multimídia.",
    },
    reports: {
      name: "Relatórios",
      description:
        "Consulte o desempenho da empresa, os orçamentos e as tendências financeiras.",
    },
  },
};
