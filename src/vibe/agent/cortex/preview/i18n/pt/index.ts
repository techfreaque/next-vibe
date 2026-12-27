import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Ver uma alteração antes de aplicar",
    titleShort: "Prévia",
    description:
      "Mostra o que uma edição, um novo texto, uma exclusão ou uma mudança de lugar faria em um arquivo do Cortex. Não altera nada.",
    tags: { cortex: "Cortex" },
    status: { loading: "Carregando prévia...", done: "Prévia pronta" },
    fields: {
      change: { label: "Alteração" },
      path: { label: "Caminho" },
      to: { label: "Novo caminho" },
      find: { label: "Texto a substituir" },
      replace: { label: "Novo texto" },
      replaceAll: { label: "Alterar em todos os lugares" },
      content: { label: "Novo texto do arquivo" },
      recursive: { label: "Incluir o conteúdo da pasta" },
      instanceId: { label: "Instância" },
      threadId: { label: "Chat" },
    },
    response: {
      path: { content: "Caminho" },
      files: { content: "Arquivos" },
      fileCount: { content: "Número de arquivos" },
      isNew: { content: "Arquivo novo" },
      diff: { content: "Alterações" },
      instance: { content: "Instância" },
      problem: { content: "Por que nada mudaria" },
    },
    modes: {
      edit: "Editar",
      write: "Escrever",
      delete: "Excluir",
      move: "Mover",
    },
    submit: "Mostrar prévia",
    widget: {
      onInstance: "Em {{instance}}",
      newFile: "Arquivo novo",
      unchanged: "O texto continua como está.",
      deleteCount: "Arquivos que serão excluídos: {{count}}",
      moveCount: "Arquivos que serão movidos: {{count}}",
      showAll: "Mostrar tudo ({{count}})",
      showLess: "Mostrar menos",
      more: "Outros {{count}} não aparecem aqui.",
      adjust: "Ajustar",
      hide: "Ocultar campos",
      failed:
        "Não foi possível carregar a prévia. Os campos abaixo mostram o que foi pedido.",
    },
    problems: {
      unreachable:
        "O arquivo está em {{instance}}, e essa instância não enviou o conteúdo. A mudança não aparece aqui. Se você aprovar, ela será feita lá mesmo assim.",
      missing: "Este arquivo não existe. Se você aprovar, nada muda.",
      noMatch:
        "O texto a substituir não está no arquivo. Se você aprovar, nada muda.",
      notUnique:
        "O texto a substituir aparece mais de uma vez no arquivo. Se você aprovar, nada muda.",
      needsRecursive:
        "É uma pasta, e o conteúdo dela não foi incluído. Se você aprovar, nada é excluído.",
      targetTaken:
        "Já existe algo no novo lugar. Se você aprovar, nada é movido.",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Não foi possível carregar a prévia.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível carregar a prévia.",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Não foi possível carregar a prévia.",
      },
      forbidden: {
        title: "Proibido",
        description: "Não foi possível carregar a prévia.",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não foi possível carregar a prévia.",
      },
      server: {
        title: "Erro do servidor",
        description: "Não foi possível carregar a prévia.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Não foi possível carregar a prévia.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Não foi possível carregar a prévia.",
      },
      conflict: {
        title: "Conflito",
        description: "Não foi possível carregar a prévia.",
      },
    },
    success: { title: "Prévia pronta", description: "Nada foi alterado" },
  },
};
