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
      viewer: "Leitor",
    },
  },
  tags: {
    companies: "Empresas",
    list: "Lista",
  },
  get: {
    title: "Empresas",
    titleShort: "Diretório de empresas",
    description:
      "Veja as empresas das quais você faz parte. Administradores da plataforma podem acessar o diretório completo.",
    includeAll: {
      label: "Todas as empresas",
      description:
        "Inclui empresas das quais você não faz parte. Disponível apenas para administradores da plataforma.",
    },
    page: {
      label: "Página",
      description: "Número da página, a partir de 1",
    },
    pageSize: {
      label: "Por página",
      description: "Resultados por página (máx. 100)",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre para ver suas empresas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de dados",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Verifique a conexão e tente de novo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma empresa encontrada",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações pendentes",
      },
    },
    success: {
      title: "Empresas carregadas",
      description: "Lista de empresas carregada",
    },
    widget: {
      noMembership: "Sem vínculo",
      back: "Voltar",
      loading: "Carregando empresas…",
      title: "Empresas",
      create: "Nova empresa",
      previous: "Anterior",
      next: "Próxima",
      total: "empresas",
      totalSingular: "empresa",
      inactive: "Inativa",
      searchPlaceholder: "Filtrar por nome, país ou moeda…",
      selectedWorkspace: "Ativa",
      empty: {
        title: "Nenhuma empresa cadastrada",
        hint: "Crie uma empresa para gerenciar a contabilidade, as faturas e a equipe.",
        cta: "Criar primeira empresa",
      },
    },
    response: {
      total: "Total",
      id: "ID",
      name: "Nome",
      type: "Tipo",
      role: "Sua função",
      isActive: "Ativo",
      country: "País",
      currency: "Moeda",
      email: "E-mail",
      createdAt: "Data de criação",
    },
  },
};
