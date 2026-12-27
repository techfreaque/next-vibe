import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    viewType: {
      calendar: "Calendário",
      grid: "Grade",
      kanban: "Kanban",
      list: "Lista",
      wiki: "Wiki",
    },
  },
  post: {
    title: "Nova pasta",
    titleShort: "Nova pasta",
    description: "Crie uma pasta.",
    dynamicTitle: "Pasta criada em {{path}}",
    plannedTitle: "Criar {{path}}",
    status: {
      loading: "Criando...",
      done: "Pasta criada",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Caminho da pasta. Use a raiz do seu idioma (por exemplo, /dokumente/ para DE ou /dokumenty/ para PL). Exemplo: /documents/projects/my-app",
      },
      viewType: {
        label: "Visualização",
        description:
          "Escolha como exibir a pasta (lista, kanban, calendário ou grade)",
      },
      createParents: {
        label: "Criar pastas",
        description: "Crie também as pastas superiores que estiverem faltando",
      },
    },
    submitButton: {
      label: "Criar",
      loadingText: "Criando...",
    },
    response: {
      path: { content: "Caminho" },
      created: { text: "Pasta criada" },
      alreadyExists: { text: "Já existe" },
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Confira o caminho",
      },
      network: {
        title: "Offline",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Você precisa entrar",
        description: "Entre primeiro",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode criar pastas aqui",
      },
      notFound: {
        title: "Pasta superior ausente",
        description: "A pasta superior não existe",
      },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Já existe",
        description: "A pasta já existe",
      },
    },
    success: {
      title: "Pasta criada",
      description: "Pasta pronta",
    },
  },
};
