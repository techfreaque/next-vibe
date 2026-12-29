import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    noRowReturned: "Nenhuma linha retornada na inserção",
    notYourConnection: "Esta conexão não pertence a você",
    mountNotFound: "Montagem não encontrada",
  },

  list: {
    title: "Diretórios montados",
    titleShort: "Montagens",
    description:
      "Atalhos nomeados de diretório para esta conexão. Cada montagem aparece como /ssh/<connection>/<name>/ no Cortex. Os terminais abrem no diretório da montagem padrão. Informe o UUID da conexão em id.",
    fields: {
      connectionId: {
        label: "Conexão",
        description: "A conexão SSH à qual estas montagens pertencem",
      },
    },
    response: {
      mounts: { title: "Montagens" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Verifique os dados informados e tente de novo",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao carregar montagens",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conexão não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Já existe uma montagem com este nome nesta conexão",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível alcançar o servidor",
      },
    },
    success: {
      title: "Montagens carregadas",
      description: "Montagens de diretório desta conexão",
    },
  },

  create: {
    title: "Adicionar montagem",
    titleShort: "Adicionar montagem",
    description:
      "Crie um atalho para uma pasta. Informe o UUID da conexão em id e o caminho absoluto da pasta remota em path. O atalho recebe o nome da última pasta do caminho.",
    fields: {
      connectionId: {
        label: "ID da conexão",
        description: "A conexão SSH onde adicionar a montagem",
      },
      path: {
        label: "Caminho do diretório",
        description:
          "Caminho absoluto na máquina, ex.: /home/deploy/project. Segmento no Cortex = basename. Define o cwd padrão do terminal quando esta é a montagem padrão.",
        placeholder: "/home/user/project",
      },
      isDefault: {
        label: "Montagem padrão",
        description:
          "Novas sessões de terminal iniciam neste diretório. Apenas uma montagem pode ser padrão por conexão.",
      },
    },
    response: {
      id: { title: "ID da montagem" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Verifique os campos do formulário e tente de novo",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao salvar a montagem",
      },
      notFound: {
        title: "Não encontrada",
        description: "Conexão não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Nome já em uso",
        description: "Já existe uma montagem com este nome nesta conexão",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível alcançar o servidor",
      },
    },
    success: {
      title: "Montagem adicionada",
      description: "Montagem de diretório adicionada com sucesso",
    },
  },

  detail: {
    titleGet: "Montagem",
    titleShortGet: "Montagem",
    descriptionGet: "Veja um atalho de diretório montado.",
    titlePatch: "Editar montagem",
    titleShortPatch: "Editar montagem",
    descriptionPatch: "Renomeie ou mova um atalho de diretório montado.",
    titleDelete: "Remover montagem",
    titleShortDelete: "Remover montagem",
    descriptionDelete:
      "Remova um atalho de montagem de diretório desta conexão.",
    fields: {
      mountId: {
        label: "ID da montagem",
        description: "Identificador único desta montagem",
      },
      path: {
        label: "Caminho do diretório",
        description:
          "Caminho absoluto na máquina. Segmento no Cortex = basename.",
        placeholder: "/home/user/project",
      },
      isDefault: {
        label: "Montagem padrão",
        description: "Novas sessões de terminal iniciam neste diretório",
      },
    },
    response: {
      id: { title: "ID da montagem" },
      name: { title: "Nome" },
      path: { title: "Caminho" },
      isDefault: { title: "Padrão" },
      createdAt: { title: "Criada em" },
      updatedAt: { title: "Atualizada em" },
      deleted: { title: "Removida" },
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Verifique os dados informados e tente de novo",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      server: {
        title: "Erro no servidor",
        description: "Falha ao atualizar a montagem",
      },
      notFound: {
        title: "Não encontrada",
        description: "Montagem não encontrada",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Nome já em uso",
        description: "Já existe uma montagem com este nome nesta conexão",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível alcançar o servidor",
      },
    },
    successGet: {
      title: "Montagem carregada",
      description: "Detalhes da montagem",
    },
    successPatch: {
      title: "Montagem atualizada",
      description: "Montagem atualizada com sucesso",
    },
    successDelete: {
      title: "Montagem removida",
      description: "Montagem removida com sucesso",
    },
    widget: {
      confirmDelete: "Remover esta montagem?",
    },
  },

  widget: {
    noMounts: "Nenhuma montagem configurada",
    noMountsHint:
      "Adicione uma montagem para criar um atalho de diretório. Os terminais vão iniciar no diretório da montagem padrão.",
    addMount: "Adicionar montagem",
    defaultBadge: "padrão",
    cortexPath: "Caminho no Cortex",
    cortexPathPrefix: "/ssh/…/",
    pathArrow: "→",
  },
};
