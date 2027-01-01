import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    chart: {
      DE: "SKR03 (2024)",
      DE_SKR03: "SKR03",
      DE_SKR04: "SKR04",
    },
    country: {
      AT: "Áustria (ÖKR)",
      DE: "Alemanha",
      XX: "IFRS genérico",
      SK: "Eslováquia (Rámcová účtová osnova)",
    },
  },
  post: {
    title: "Configurar plano de contas",
    titleShort: "Configurar plano de contas",
    description:
      "Use um modelo para adicionar as contas que sua empresa precisa.",
    companyId: {
      label: "Empresa",
      description: "Escolha a empresa que você quer configurar.",
      placeholder: "Escolha uma empresa",
    },
    country: {
      label: "Modelo contábil",
      description: "Escolha a estrutura de contas que você quer adicionar.",
      placeholder: "Escolha um modelo",
    },
    chart: {
      label: "Plano de contas",
      once: "Você escolhe uma vez. Depois da configuração não dá para trocar.",
      skr03:
        "Já selecionado. Mantenha, a menos que seu consultor fiscal diga outra coisa.",
      skr04:
        "Escolha este se o seu consultor fiscal trabalha com SKR04. Ele segue a ordem do balanço.",
      kept: "Esta empresa já tem {{chart}}. As contas dela ficam como estão.",
      wrongCountry: "Escolha um plano de contas que pertença ao país.",
    },
    response: {
      created: "Contas criadas",
      skipped: "Contas existentes mantidas",
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Entre na sua conta para configurar o plano de contas",
      },
      validation: {
        title: "Erro de validação",
        description: "Confira a empresa e o modelo contábil.",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Apenas proprietários e administradores da empresa podem configurar contas",
      },
      server: {
        title: "Erro no servidor",
        description: "Tente aplicar o modelo de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      conflict: {
        title: "Revise a configuração",
        description:
          "Recarregue as contas atuais da empresa antes de aplicar o modelo.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor",
      },
      notFound: {
        title: "Modelo não encontrado",
        description:
          "Nenhum modelo de plano de contas encontrado para este país",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: {
      title: "Plano de contas pronto",
      description:
        "O modelo foi aplicado. Confira abaixo as contas novas e as existentes.",
    },
    widget: {
      review: "Revise a configuração das contas",
      previewLoading: "Consultando as contas existentes…",
      previewFailed: "A quantidade de contas atuais está indisponível.",
      existing: "Contas existentes: {{count}}.",
      empty: "Esta empresa ainda não tem contas.",
      consequences:
        "A configuração acrescenta os códigos do modelo que faltam e preserva as contas existentes.",
      submit: "Adicionar contas do modelo",
      back: "Voltar",
      viewAccounts: "Abrir plano de contas",
      viewPeriods: "Ver períodos contábeis",
    },
  },
  title: "Configurar plano de contas",
  description: "Crie as contas da empresa a partir de um modelo",
  category: "Plano de contas",
  tag: "Configuração",
};
