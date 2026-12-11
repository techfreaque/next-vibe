import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Cortex",
  backToChat: "Voltar ao chat",
  description:
    "Consulte, edite ou exclua arquivos, documentos, conversas e habilidades que sua IA guarda.",
  openFullPage: "Abrir página completa",
  signIn: {
    title: "Entre para sua IA lembrar de você",
    description:
      "O Cortex guarda a memória da sua IA de um chat para outro. Entre para ver e ajustar o que ela lembra.",
    logIn: "Entrar",
    signUp: "Criar conta grátis",
  },
  modal: {
    title: "Cortex",
    description: "Consulte e gerencie o que sua IA guarda na memória.",
  },
  workspace: {
    explorer: "Explorador",
    searchTab: "Buscar",
    filterPlaceholder: "Filtrar pelo nome do arquivo",
    refresh: "Atualizar",
    loading: "Carregando",
    emptyFolder: "Pasta vazia",
    loadFailed: "Não foi possível carregar a pasta",
    retry: "Tentar de novo",
    noFilterMatch:
      "Nenhum arquivo carregado corresponde. Abra mais pastas ou busque no conteúdo.",
    showTree: "Mostrar árvore de arquivos",
    hideTree: "Ocultar árvore de arquivos",
    quickOpen: "Ir para arquivo",
    quickOpenPlaceholder: "Digite o nome de um arquivo",
    quickOpenEmpty: "Nenhum arquivo encontrado",
    quickOpenOpenFiles: "Arquivos abertos",
    quickOpenFiles: "Arquivos",
    quickOpenSearch: 'Buscar "{{query}}" no conteúdo',
    emptyTitle: "Nenhum arquivo aberto",
    emptyMessage:
      "Escolha um arquivo na árvore ou pressione {{shortcut}} para ir direto a ele.",
    save: "Salvar",
    saving: "Salvando",
    saveFailed: "Não salvo: {{message}}",
    readOnly: "Somente leitura",
    readOnlyHint: "Vem das suas conversas, habilidades ou tarefas. Altere lá.",
    unsaved: "Alterações não salvas",
    closeTab: "Fechar {{name}}",
    discardTitle: "Descartar as alterações em {{name}}?",
    discardMessage: "Tudo desde o último salvamento será perdido.",
    discard: "Descartar",
    keepEditing: "Continuar editando",
    stats: "{{lines}} linhas, {{size}}",
    history: "Histórico",
    closeHistory: "Fechar histórico",
    restoreDiff: "O que uma restauração muda no arquivo atual",
    changeDiff: "O que esta alteração fez",
    noDiff: "Sem diferença",
    diffTruncated: "Diff longo, encurtado.",
    unsavedBeforeRestore:
      "Salve ou descarte suas alterações antes de restaurar uma versão.",
    searchPlaceholder: "Buscar em nomes e conteúdo",
    searchHint:
      "Pressione Enter para buscar. Encontra nomes de arquivo e texto.",
    searchNoResults: "Nenhum resultado",
    searchFailed: "A busca falhou: {{message}}",
    fileFailed: "Não foi possível abrir o arquivo",
  },
};
