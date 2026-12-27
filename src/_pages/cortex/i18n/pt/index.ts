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
    newFile: "Novo arquivo",
    newFileTitle: "Caminho do novo arquivo",
    newFileMessage:
      "As memórias ({{memories}}) são o que sua IA sabe sobre você e usa em cada chat. Os documentos ({{documents}}) são suas notas e arquivos de projeto. Informe um caminho dentro de uma das duas pastas.",
    newFileInvalid:
      "O caminho deve ser um arquivo dentro de {{memories}} ou {{documents}}.",
    newFileFailed: "Não foi possível criar o arquivo: {{message}}",
    newFileCreate: "Criar",
    cancel: "Cancelar",
    delete: "Excluir",
    deleteTitle: "Excluir {{name}}?",
    deleteMessage:
      "O arquivo vai para a lixeira e sua IA deixa de vê-lo. De lá você pode recuperá-lo.",
    deleteFailed: "Não foi possível excluir: {{message}}",
    emptyGuide:
      "As memórias são o que sua IA lembra sobre você em cada chat. Os documentos são suas notas e arquivos de projeto. Threads, skills, uploads e as outras pastas vêm dos seus chats e ficam somente leitura aqui. Crie um arquivo em {{memories}} ou {{documents}} para adicionar o seu conteúdo.",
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
      "Pressione Enter para buscar nomes de arquivos, texto em documentos e texto nos arquivos enviados em formatos compatíveis.",
    searchNoResults: "Nenhum resultado",
    searchFailed: "A busca falhou: {{message}}",
    fileFailed: "Não foi possível abrir o arquivo",
  },
};
