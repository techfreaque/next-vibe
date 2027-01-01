import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Usuários",

  roles: {
    widget: {
      added: "Função atribuída: {{role}}",
      removed: "Função removida: {{role}}",
      removeWarning:
        "O usuário perde todas as permissões desta função na próxima solicitação.",
      addHint: "A alteração entra em vigor na próxima solicitação do usuário.",
    },
    post: {
      title: "Atribuir função ao usuário",
      titleShort: "Atribuir função",
      description: "Atribua uma função a uma conta de usuário",
      container: {
        title: "Atribuir função",
        description: "Escolha a função que você quer atribuir a este usuário",
      },
      id: {
        label: "Usuário",
        description: "ID único de quem vai receber a função",
        placeholder: "Informe o ID do usuário...",
      },
      role: {
        label: "Função",
        description: "Função que o usuário vai receber",
        placeholder: "Escolha uma função...",
      },
      submit: {
        label: "Atribuir função",
      },
      response: {
        roleId: {
          content: "ID da atribuição da função",
        },
        userId: {
          content: "ID do usuário",
        },
        assignedRole: {
          content: "Função atribuída",
        },
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre para gerenciar as funções dos usuários",
        },
        validation: {
          title: "Falha na validação",
          description: "Informe um ID de usuário e uma função válidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Só administradores podem gerenciar funções de usuários",
        },
        notFound: {
          title: "Usuário não encontrado",
          description: "Não encontramos o usuário informado",
          detail: "Nenhum usuário encontrado com o ID {{userId}}.",
        },
        conflict: {
          title: "Função já atribuída",
          description: "Este usuário já tem essa função",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas que serão perdidas",
        },
        server: {
          title: "Erro no servidor",
          description: "Um erro no servidor impediu a atribuição da função",
          detail:
            "Não foi possível atribuir a função {{role}} ao usuário {{userId}}.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao atribuir a função",
        },
      },
      success: {
        title: "Função atribuída",
        description: "O usuário já tem a função",
      },
    },
    delete: {
      title: "Remover função do usuário",
      titleShort: "Remover função",
      description: "Revogue uma função de uma conta de usuário",
      container: {
        title: "Remover função",
        description: "Escolha a função que você quer remover deste usuário",
      },
      id: {
        label: "Usuário",
        description: "ID único de quem vai perder a função",
        placeholder: "Informe o ID do usuário...",
      },
      role: {
        label: "Função",
        description: "Função que o usuário vai perder",
        placeholder: "Escolha uma função...",
      },
      submit: {
        label: "Remover função",
      },
      response: {
        success: {
          content: "Função removida",
        },
      },
      errors: {
        unauthorized: {
          title: "Acesso não autorizado",
          description: "Entre para gerenciar as funções dos usuários",
        },
        validation: {
          title: "Falha na validação",
          description: "Informe um ID de usuário e uma função válidos",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Só administradores podem gerenciar funções de usuários",
        },
        notFound: {
          title: "Usuário não encontrado",
          description: "Não encontramos o usuário informado",
          detail: "Nenhum usuário encontrado com o ID {{userId}}.",
        },
        conflict: {
          title: "Erro de conflito",
          description: "Há dependências que impedem a remoção da função",
        },
        network: {
          title: "Erro de rede",
          description: "Não foi possível conectar ao servidor",
        },
        unsavedChanges: {
          title: "Alterações não salvas",
          description: "Você tem alterações não salvas que serão perdidas",
        },
        server: {
          title: "Erro no servidor",
          description: "Um erro no servidor impediu a remoção da função",
          detail:
            "Não foi possível remover a função {{role}} do usuário {{userId}}.",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado ao remover a função",
        },
      },
      success: {
        title: "Função removida",
        description: "O usuário perdeu a função",
      },
    },
  },
  enums: {
    userRole: {
      public: "Público",
      customer: "Cliente",
      partnerAdmin: "Administrador do parceiro",
      partnerEmployee: "Colaborador do parceiro",
      admin: "Administrador",
      cliOff: "CLI desativada",
      cliAuthBypass: "CLI sem autenticação",
      aiToolOff: "Ferramenta de IA desativada",
      aiAsksFirst: "A IA pergunta primeiro",
      webOff: "Web desativada",
      mcpOff: "MCP desativado",
      mcpVisible: "MCP visível",
      productionOff: "Produção desativada",
      skillOff: "Skill desativada",
    },
  },
};
