import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Empresas",
  tags: {
    companies: "Empresas",
    create: "Criar",
    list: "Listar",
    get: "Consultar",
    update: "Atualizar",
    members: "Membros",
    invite: "Convidar",
    management: "Gestão",
  },
  endpointCategories: {
    companies: "Empresas",
    companyManagement: "Gestão de empresas",
    companyMembers: "Membros da empresa",
  },
  roleHelp: {
    compare: "Comparar todas as funções",
    owner: "Pode fazer tudo, mudar funções e nomear outros proprietários.",
    admin:
      "Dirige a empresa com você: configurações, acessos e aprovações, além de tudo o que as funções abaixo permitem.",
    accountant:
      "Cuida da contabilidade: faturas, contas a pagar, banco e lançamentos, além do trabalho diário de um membro.",
    member:
      "Faz o trabalho do dia a dia: contatos, vendas, compras, estoque e caixa. Também pode consultar a contabilidade.",
    viewer:
      "Consulta a contabilidade, as compras, o estoque e as oportunidades de venda e abre o perfil da empresa. Não pode alterar nada.",
    booksViewer:
      "Consulta a contabilidade e relatórios como a demonstração de resultados e o balanço. Não abre o perfil da empresa nem altera nada.",
  },
  enums: {
    companyType: {
      b2b: "Venda para empresas",
      b2c: "Venda para consumidores",
      individual: "Pessoa física",
    },
    companyMemberRole: {
      booksViewer: "Somente consulta aos livros",
      owner: "Proprietário",
      admin: "Administrador",
      member: "Membro",
      accountant: "Contador",
      viewer: "Consultar livros e operações da empresa",
    },
  },

  // Shared auth/repository error messages
  auth: {
    errors: {
      noAccess: {
        title:
          "Não tens acesso a esta empresa, ou a tua função nela não o permite. Escolhe uma das tuas empresas na lista de empresas.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa de permissão para fazer isso",
      },
      notFound: {
        title: "Empresa não encontrada",
        description: "Esta empresa não existe",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente novamente.",
      },
      patchNotFound: {
        title: "Empresa não encontrada",
        description: "Não encontramos a empresa que você quer atualizar",
      },
      patchServer: {
        title: "Erro no servidor",
        description: "Não foi possível atualizar a empresa",
      },
    },
  },

  // update-role endpoint translations
  updateRole: {
    patch: {
      title: "Alterar função do membro",
      titleShort: "Alterar acesso",
      description:
        "Altere a função de um membro. Só o proprietário pode fazer isso.",
      companyId: { label: "ID da empresa", description: "Empresa" },
      memberId: {
        label: "ID do membro",
        description: "Membro cuja função você quer alterar",
      },
      role: {
        label: "Nova função",
        description: "Função que você quer atribuir ao membro",
        placeholder: "Escolha uma função",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Dados inválidos",
        },
        unauthorized: {
          title: "Entre na sua conta",
          description: "Entre para alterar as funções dos membros",
        },
        forbidden: {
          title: "Só para o proprietário",
          description:
            "Só o proprietário da empresa pode alterar as funções dos membros",
        },
        conflict: {
          title: "Conflito",
          description: "Os dados estão em conflito",
        },
        server: {
          title: "Erro no servidor",
          description: "Algo deu errado. Tente novamente.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente novamente",
        },
        notFound: {
          title: "Membro não encontrado",
          description: "Este membro não faz parte da empresa",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Função atualizada",
        description: "A nova função do membro já está em vigor",
      },
      response: {
        memberId: "ID do membro",
        role: "Nova função",
      },
      widget: {
        back: "Voltar para membros",
        successLabel: "Função atualizada",
        title: "Alterar função do membro",
      },
    },
  },

  // remove endpoint translations
  removeMember: {
    post: {
      title: "Remover acesso",
      titleShort: "Remover acesso",
      description:
        "Remova um membro da empresa. A empresa precisa manter pelo menos um proprietário.",
      companyId: { label: "ID da empresa", description: "Empresa" },
      memberId: {
        label: "ID do membro",
        description: "Membro que você quer remover",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Dados inválidos",
        },
        unauthorized: {
          title: "Entre na sua conta",
          description: "Entre para remover membros",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Só proprietários e administradores podem remover membros. A empresa precisa manter pelo menos um proprietário.",
        },
        conflict: {
          title: "Último proprietário",
          description: "A empresa precisa manter pelo menos um proprietário",
        },
        server: {
          title: "Erro no servidor",
          description: "Algo deu errado. Tente novamente.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        network: {
          title: "Erro de rede",
          description: "Confira sua conexão e tente novamente",
        },
        notFound: {
          title: "Membro não encontrado",
          description: "Este membro não faz parte da empresa",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas",
        },
      },
      success: {
        title: "Membro removido",
        description:
          "Esta pessoa já não tem acesso à empresa. Você pode verificar os acessos na lista da equipe.",
      },
      response: {
        removedMemberId: "ID do membro removido",
      },
      widget: {
        currentAccess: "Acesso atual",
        revokedHint:
          "{{person}} não tem mais o acesso “{{role}}” nesta empresa. Abra a lista da equipe para ver quem ainda tem acesso.",
        back: "Voltar para membros",
        successLabel: "Acesso removido",
        confirmTitle: "Remover acesso?",
        confirmDescription:
          "Ao confirmar, a pessoa perde imediatamente o acesso à empresa. Você pode conceder acesso novamente mais tarde.",
        confirmButton: "Remover acesso",
        cancelButton: "Cancelar",
      },
    },
  },
};
