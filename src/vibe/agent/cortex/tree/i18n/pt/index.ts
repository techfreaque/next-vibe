import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Mostrar estrutura de pastas",
    titleShort: "Estrutura de pastas",
    description:
      "Veja a estrutura de pastas completa. Em caminhos /ssh/, a estrutura mostra as máquinas e resume os pontos de montagem. Use cortex-list ou cortex-exec para navegar pelas subpastas.",
    dynamicTitle: "Estrutura de {{path}}",
    status: {
      loading: "Lendo pastas…",
      done: "Leitura concluída",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description: "Caminho inicial. O padrão é a raiz.",
      },
      depth: {
        label: "Profundidade",
        description: "Número de níveis de pasta a exibir",
      },
    },
    submitButton: {
      label: "Mostrar estrutura de pastas",
      loadingText: "Carregando…",
    },
    response: {
      coverage: { content: "Lido nesta conversa" },
      tree: { content: "Estrutura de pastas" },
      totalFiles: { text: "Arquivos" },
      totalDirs: { text: "Pastas" },
      complete: {
        text: "Completo",
        partial: "Só os arquivos mais recentes aparecem aqui",
      },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Confira o caminho e a profundidade",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para ver esta estrutura",
      },
      notFound: { title: "Não encontrado", description: "A pasta não existe" },
      server: {
        title: "Erro no servidor",
        description: "O servidor encontrou um erro",
      },
      unknown: { title: "Erro", description: "Ocorreu um erro" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Antes de continuar, salve ou descarte as alterações",
      },
      conflict: { title: "Conflito", description: "Tente de novo" },
    },
    success: {
      title: "Estrutura de pastas",
      description: "Estrutura de pastas disponível",
    },
  },
};
