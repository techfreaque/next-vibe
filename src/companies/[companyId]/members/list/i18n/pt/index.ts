import { translations as companyTranslations } from "@/companies/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Empresas",
    members: "Membros",
    list: "Lista",
  },
  record: {
    title: "Membro da equipe",
    description: "Veja a função e as permissões deste membro.",
    notFound: "Membro não encontrado",
  },
  get: {
    search: "Nome ou parte do e-mail",
    title: "Acessos à empresa",
    titleShort: "Acessos à empresa",
    description: "Liste todos os membros desta empresa",
    companyId: {
      label: "ID da empresa",
      description: "Empresa cujos membros você quer listar",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "ID da empresa inválido",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para ver os membros da empresa",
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
        description: "Algo deu errado. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
    },
    success: {
      title: "Membros carregados",
      description: "Lista de membros carregada",
    },
    response: {
      id: "ID do membro",
      userId: "ID do usuário",
      email: "E-mail",
      name: "Nome",
      role: "Função",
      isActive: "Ativo",
      joinedAt: "Data de entrada",
    },
    widget: {
      title: "Acessos à empresa",
      invite: "Dar acesso",
      updateRole: "Alterar acesso",
      remove: "Remover acesso",
      active: "Ativo",
      inactive: "Inativo",
      empty: {
        title: "A equipe ainda não tem membros",
        hint: "Convide colegas para ajudar na contabilidade e nas operações da empresa.",
      },
    },
  },
  personAccess: {
    title: "Permissões",
    books: "Consultar os livros",
    booksHint: "Pode consultar os registos de receitas e despesas da empresa.",
    otherAreas: "Outras áreas da empresa",
    noAccess: "Sem acesso",
    grant: "Conceder acesso",
    revoke: "Retirar acesso",
    granted: "{{email}} já pode consultar os livros.",
    revoked: "{{email}} já não tem acesso aos livros.",
    failed:
      "Não foi possível confirmar a alteração para {{email}}. Verifica o acesso e tenta novamente.",
    check: "Verificar acesso",
    team: "Abrir lista da equipa",
    more: "Gerir todos os acessos",
    loading: "A carregar os acessos…",
    loadFailed: "Não foi possível carregar os acessos.",
    retry: "Tentar novamente",
  },
};
