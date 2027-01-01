import { translations as companyTranslations } from "@/companies/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: {
      owner: "Proprietário",
      admin: "Administrador",
      member: "Membro",
      accountant: "Contador",
      viewer: "Visualizador",
    },
  },
  tags: {
    companies: "Empresas",
    get: "Consultar",
  },
  get: {
    title: "Perfil da empresa",
    titleShort: "Perfil da empresa",
    description: "Consulte os dados da empresa",
    companyId: {
      label: "ID da empresa",
      description: "Empresa que você quer consultar",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da empresa inválido",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para ver os detalhes da empresa",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não faz parte desta empresa",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      server: {
        title: "Erro no servidor",
        description: "A solicitação falhou. Tente novamente.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de conexão",
        description: "Verifique sua conexão e tente novamente",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe ou você perdeu o acesso",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Empresa carregada",
      description: "Detalhes da empresa carregados",
    },
    widget: {
      nextInvoiceSequence: "Próximo número de fatura previsto",
      address: "Endereço",
      addressMissing: "Falta. Suas faturas precisam mostrá-lo.",
      taxNumberMissing:
        "Falta. Suas faturas precisam mostrar este número ou o de IVA.",
      addTaxNumber: "Adicionar número fiscal",
      addAddress: "Adicionar endereço",
      bankAccount: "Conta bancária",
      bankAccountMissing: "Nenhuma conta bancária salva",
      addBankAccount: "Adicionar conta bancária",
      activeMembers: "Membros ativos",
      backToList: "Empresas",
      type: "Tipo de cliente",
      loadFailed: "Não foi possível carregar esta empresa",
      retry: "Tentar novamente",
      related: "Trabalhar nesta empresa",
      setupAccounting: "Configurar contabilidade",
      back: "Voltar",
      loading: "Carregando empresa...",
      edit: "Editar",
      members: "Equipe",
      invite: "Convidar membro",
      chartOfAccounts: "Plano de contas",
      viewInvoices: "Ver faturas",
      viewTerminals: "Ver terminais de PDV",
      active: "Ativa",
      inactive: "Inativa",
      country: "País",
      currency: "Moeda",
      vatNumber: "Número de IVA",
      taxId: "Número fiscal",
      registrationNumber: "Número de registro",
      fiscalYearStart: "Início do ano fiscal",
      email: "E-mail",
      phone: "Telefone",
      website: "Site",
      createdAt: "Criada em",
      actions: "Ações",
      modules: {
        accounting: {
          label: "Contabilidade",
        },
        invoices: {
          label: "Faturas",
        },
        estimates: {
          label: "Orçamentos",
        },
        bills: {
          label: "Contas a pagar",
        },
        pos: {
          label: "Ponto de venda",
        },
        purchasing: {
          label: "Compras",
        },
        inventory: {
          label: "Estoque",
        },
        team: {
          label: "Equipe",
        },
        tax: {
          label: "Impostos e IVA",
        },
        bank: {
          label: "Conciliação bancária",
        },
        paymentSettings: {
          label: "Configurações de pagamento",
        },
      },
      change: "Alterar",
      changeAddress: "Alterar endereço",
      changeTaxNumber: "Alterar número fiscal",
      changeBankAccount: "Alterar conta bancária",
    },
  },
};
