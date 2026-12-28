import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Listar conteúdo da pasta",
    titleShort: "Listar arquivos",
    description: "Veja o que há na pasta.",
    dynamicTitle: "Conteúdo de {{path}} listado",
    widget: {
      rootFolder: "Ir para a pasta principal",
    },
    status: {
      loading: "Listando…",
      done: "Listagem concluída",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Pasta a listar. /ssh mostra todas as máquinas. /ssh/<name>/ mostra arquivos ou volumes montados. /ssh/<name>/<mount>/ mostra o conteúdo do volume montado.",
      },
    },
    submitButton: {
      label: "Explorar",
      loadingText: "Carregando…",
    },
    emptyState: "Esta pasta está vazia",
    folderNames: {
      memories: "Memórias",
      documents: "Documentos",
      threads: "Conversas",
      skills: "Habilidades",
      tasks: "Tarefas",
      uploads: "Arquivos enviados",
      searches: "Buscas",
      gens: "Mídia gerada",
      favorites: "Favoritos",
      inbox: "Caixa de entrada",
      projects: "Projetos",
      knowledge: "Conhecimento",
      journal: "Diário",
      templates: "Modelos",
      identity: "Identidade",
      expertise: "Áreas de especialidade",
      context: "Contexto",
    },
    response: {
      coverage: { content: "Lido nesta conversa" },
      path: { content: "Caminho" },
      entries: {
        name: { content: "Nome" },
        path: { content: "Caminho" },
        nodeType: { text: "Tipo" },
        size: { text: "Tamanho" },
        updatedAt: { content: "Atualizado em" },
        lastChange: { content: "Última alteração por" },
        pinned: { text: "Fixado" },
        pinFits: { text: "Cabe no prompt" },
      },
      total: { text: "Total" },
      complete: {
        text: "Completo",
        partial: "Só os arquivos mais recentes aparecem aqui",
      },
      writable: { text: "Permite gravação" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta primeiro",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode ver esta pasta",
      },
      notFound: { title: "Não encontrado", description: "A pasta não existe" },
      server: { title: "Erro no servidor", description: "Algo deu errado" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte suas alterações primeiro",
      },
      conflict: { title: "Conflito", description: "Tente de novo" },
    },
    success: {
      title: "Listagem concluída",
      description: "Confira o conteúdo da pasta",
    },
  },
};
