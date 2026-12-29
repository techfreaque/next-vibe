import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    cortex: "Cortex",
  },
  enums: {
    source: {
      ai: "IA",
      user: "Usuário",
      background: "Execução em segundo plano",
      sync: "Sincronização",
    },
    operation: {
      edit: "Edição",
      write: "Edição",
      revert: "Reversão",
      restore: "Restauração",
      create: "Criação",
      delete: "Exclusão",
      move: "Movimentação",
      protect: "Proteção",
      pin: "Virou regra",
      unpin: "Não é mais regra",
    },
  },
  fields: {
    onlyChange: {
      label: "Só uma alteração",
      description:
        "O changeId que você quer ver. Deixe vazio para as últimas alterações",
    },
    changeId: {
      label: "Alteração",
      description:
        "Deixe vazio para desfazer a última alteração desta conversa. Para as outras, o changeId que vem de cortex-changes",
    },
    limit: {
      label: "Quantas",
      description:
        "Quantas entradas mostrar, das mais recentes às mais antigas",
    },
    everything: {
      label: "Tudo",
      description: "Excluir de vez tudo o que está na lixeira",
    },
    path: {
      label: "Arquivo",
      description:
        "Caminho do arquivo no Cortex, ex. /memories/identity/name.md",
      placeholder: "/memories/identity/name.md",
    },
    revisionId: {
      label: "Versão",
      description: "revisionId de uma entrada do cortex-history",
    },
    beforeChange: {
      label: "Versão de antes desta mudança",
      description:
        "Restaura o conteúdo de logo antes desta mudança em vez do de logo depois",
    },
  },
  response: {
    title: { content: "Nome" },
    changeId: { content: "Alteração" },
    chatTitle: { content: "Conversa" },
    taskName: { content: "Tarefa" },
    fileCount: { content: "Arquivos" },
    previousPath: { content: "Antes" },
    reason: { content: "Motivo" },
    undoId: { content: "Desfazer isto" },
    deletedAt: { content: "Excluído" },
    deletedTotal: { text: "Na lixeira" },
    erased: { text: "Excluídos de vez" },
    path: { content: "Arquivo" },
    fileExists: { text: "O arquivo existe" },
    total: { text: "Versões" },
    revisions: { content: "Versões" },
    revisionId: { content: "Versão" },
    createdAt: { content: "Alterado em" },
    source: { content: "Alterado por" },
    operation: { content: "Ferramenta" },
    added: { content: "Linhas adicionadas" },
    removed: { content: "Linhas removidas" },
    firstChange: { content: "Primeiras palavras alteradas" },
    size: { content: "Tamanho" },
    isCurrent: { text: "Versão atual" },
    content: { content: "Conteúdo desta versão" },
    changeDiff: { content: "O que esta mudança fez" },
    currentDiff: { content: "O que restaurar mudaria" },
    changed: { text: "Restaurado" },
    newRevisionId: { content: "Versão para desfazer" },
    updatedAt: { content: "Atualizado" },
  },
  errors: {
    changeNotFound:
      "Esta alteração não está mais guardada. cortex-changes mostra o que dá para desfazer.",
    notInTrash: "Este arquivo não está na lixeira.",
    chooseTrash:
      "Informe o revisionId de um arquivo excluído, ou everything true para esvaziar a lixeira.",
    validation: {
      title: "Dados inválidos",
      description:
        "Informe um caminho de arquivo do Cortex ou um revisionId do cortex-history",
    },
    network: { title: "Sem conexão", description: "Servidor fora de alcance" },
    unauthorized: {
      title: "Sem login",
      description: "Entre na sua conta primeiro",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não pode alterar este arquivo",
    },
    notFound: {
      title: "Versão não encontrada",
      description: "Esta versão não está mais guardada",
    },
    revisionNotFound:
      "Esta versão não está mais guardada. Guardamos só as últimas {{perFile}} mudanças por arquivo. Veja no cortex-history o que sobrou.",
    server: {
      title: "Erro no servidor",
      description: "Não foi possível carregar o histórico",
    },
    unknown: { title: "Erro", description: "Algo deu errado" },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte primeiro",
    },
    conflict: {
      title: "Conflito",
      description: "O arquivo mudou durante a restauração. Tente de novo.",
    },
  },
  list: {
    title: "Histórico do arquivo",
    titleShort: "Histórico",
    description:
      "Lista as versões guardadas de um arquivo do Cortex, da mais nova para a mais antiga. Cada entrada é uma mudança: quando aconteceu, quem fez (IA ou usuário), com qual ferramenta (edit, write, revert, restore), quantas linhas entraram e saíram e se ela bate com o arquivo atual. cortex-revision mostra uma versão e o diff dela com o arquivo atual; cortex-restore traz a versão de volta. Ficam guardadas as últimas 100 mudanças por arquivo.",
    dynamicTitle: "Histórico de {{path}}",
    status: {
      loading: "Carregando histórico...",
      done: "Histórico",
    },
    submitButton: {
      label: "Ver histórico",
      loadingText: "Carregando...",
    },
    success: {
      title: "Histórico carregado",
      description: "Versões guardadas do arquivo",
    },
  },
  view: {
    title: "Versão do arquivo",
    titleShort: "Versão",
    description:
      "Mostra uma versão guardada de um arquivo do Cortex: o conteúdo completo, o que aquela mudança fez (diff de antes para depois) e como ela difere do arquivo atual (currentDiff é exatamente o que o cortex-restore aplicaria). O revisionId vem do cortex-history.",
    dynamicTitle: "Versão de {{path}}",
    status: {
      loading: "Carregando versão...",
      done: "Versão",
    },
    submitButton: {
      label: "Ver versão",
      loadingText: "Carregando...",
    },
    success: {
      title: "Versão carregada",
      description: "Versão guardada com seus diffs",
    },
  },
  restore: {
    title: "Restaurar versão",
    titleShort: "Restaurar",
    description:
      "Traz de volta uma versão guardada de um arquivo do Cortex: o conteúdo de logo depois daquela mudança vira o conteúdo atual. Com beforeChange em true volta o conteúdo de logo antes, o que desfaz a mudança e tudo o que veio depois. Um arquivo apagado é criado de novo. A restauração é guardada como nova versão, então dá para desfazer: chame de novo com o newRevisionId retornado e beforeChange em true. O revisionId vem do cortex-history.",
    dynamicTitle: "{{path}} restaurado",
    status: {
      loading: "Restaurando...",
      done: "Restaurado",
    },
    submitButton: {
      label: "Restaurar",
      loadingText: "Restaurando...",
    },
    success: {
      title: "Versão restaurada",
      description: "O arquivo está com o conteúdo restaurado",
    },
  },
  changes: {
    title: "Alterações recentes",
    titleShort: "Alterações",
    description:
      "Mostra o que mudou há pouco nos arquivos do usuário, do mais recente ao mais antigo, uma entrada por pedido: tudo o que o assistente fez por uma mensagem, com a conversa e o que aconteceu com cada arquivo (criado, editado, movido, excluído). Para desfazer um pedido inteiro, passe o changeId para cortex-undo. Para as versões de um arquivo, use cortex-history.",
    status: { loading: "Carregando alterações...", done: "Alterações" },
    submitButton: { label: "Ver alterações", loadingText: "Carregando..." },
    success: {
      title: "Alterações carregadas",
      description: "O que mudou há pouco",
    },
  },
  undo: {
    title: "Desfazer um pedido",
    titleShort: "Desfazer",
    description:
      "Desfaz tudo o que um pedido mudou nos arquivos do usuário: os editados voltam ao texto antigo, os excluídos reaparecem, os movidos voltam ao lugar e os novos vão para a lixeira. Um arquivo que mudou de novo depois fica como está e é citado com o motivo. A proteção não muda. Com o undoId devolvido, isto também pode ser desfeito. Sem changeId, desfaz a última alteração desta conversa; para as outras, o changeId está em cortex-changes.",
    status: { loading: "Desfazendo...", done: "Desfeito" },
    submitButton: {
      label: "Desfazer alterações",
      loadingText: "Desfazendo...",
    },
    success: {
      title: "Desfeito",
      description: "Os arquivos voltaram a ser como antes",
    },
    changedSince:
      "Ele mudou de novo depois disso, então fica como está. Use cortex-history para recuperar uma versão.",
  },
  trash: {
    title: "Lixeira",
    titleShort: "Lixeira",
    description:
      "Mostra os arquivos excluídos do usuário, do mais recente ao mais antigo. O texto fica aqui até o usuário excluir de vez. Para recuperar um, chame cortex-restore com o revisionId dele e beforeChange true.",
    status: { loading: "Carregando a lixeira...", done: "Lixeira" },
    submitButton: { label: "Ver lixeira", loadingText: "Carregando..." },
    success: { title: "Lixeira carregada", description: "Arquivos excluídos" },
  },
  trashDelete: {
    title: "Excluir de vez",
    titleShort: "Excluir de vez",
    description:
      "Exclui de vez um arquivo da lixeira, ou tudo o que há nela, com todas as versões guardadas. Não dá para desfazer.",
    status: { loading: "Excluindo...", done: "Excluído de vez" },
    submitButton: { label: "Excluir de vez", loadingText: "Excluindo..." },
    success: {
      title: "Excluído de vez",
      description: "Os arquivos e as versões não existem mais",
    },
  },
  widget: {
    askedUndo: "Estes arquivos voltam a ficar como antes.",
    noChangesTitle: "Nenhuma alteração ainda",
    noChangesMessage:
      "Quando você ou o assistente mudar um arquivo, ele aparece aqui.",
    oneChange: "Alterado fora de uma conversa",
    moreFiles: "e mais {{count}}",
    undoChange: "Desfazer",
    undoFiles: "Desfazer nos {{count}} arquivos",
    undoUndo: "Refazer as alterações",
    undoneFiles: "Como eram antes",
    nothingToUndo: "Nada para desfazer. Os arquivos já estão como antes.",
    leftFiles: "Ficaram como estão",
    confirmUndoTitle: "Desfazer tudo o que veio deste pedido?",
    confirmUndoDescription:
      "Todos os arquivos alterados voltam a ser como antes. Os que mudaram de novo depois ficam como estão. Isto também pode ser desfeito.",
    cancel: "Cancelar",
    deleteForGood: "Excluir de vez",
    emptyTrash: "Esvaziar lixeira",
    confirmEraseTitle: "Excluir este arquivo de vez?",
    confirmEraseDescription:
      "{{path}} e todas as versões vão desaparecer. Não tem volta.",
    confirmEmptyTitle: "Esvaziar a lixeira?",
    confirmEmptyDescription:
      "Todos os arquivos excluídos e as versões deles vão desaparecer. Não tem volta.",
    trashEmptyTitle: "A lixeira está vazia",
    trashEmptyMessage:
      "Os arquivos excluídos ficam aqui até você excluir de vez.",
    versionTitle: "Versão de {{date}}",
    emptyTitle: "Nenhuma versão guardada ainda",
    emptyMessage:
      "Cada mudança neste arquivo aparece aqui. As últimas {{perFile}} por arquivo ficam guardadas.",
    fileGone:
      "Este arquivo não existe mais. Restaurar uma versão cria o arquivo de novo.",
    current: "Atual",
    renamed: "Mudança de nome",
    byAi: "Alterado pela IA",
    byUser: "Alterado por você",
    byBackground: "Alterado pela sua IA por conta própria",
    earlierChanges: "Alterações anteriores neste arquivo: {{count}}",
    bySync: "Sincronizado de outro dispositivo",
    view: "Ver",
    restore: "Restaurar",
    restoreBefore: "Restaurar a versão de antes desta mudança",
    restoring: "Restaurando...",
    restored:
      "Restaurado. O conteúdo anterior ficou guardado como nova versão.",
    alreadyCurrent:
      "Nada para restaurar. O arquivo já tem exatamente este conteúdo.",
    undo: "Desfazer restauração",
    undone: "Restauração desfeita.",
    sameAsCurrent: "Esta versão é igual ao arquivo atual.",
    showContent: "Mostrar conteúdo",
    hideContent: "Ocultar conteúdo",
    emptyContent: "Arquivo vazio",
    confirmTitle: "Restaurar esta versão?",
    confirmDescription:
      "{{path}} volta a ter o conteúdo de {{date}}. O conteúdo atual fica guardado como versão, então você pode desfazer.",
    confirmBeforeTitle: "Restaurar a versão de antes desta mudança?",
    confirmBeforeDescription:
      "{{path}} volta a ser como era logo antes da mudança de {{date}}. O conteúdo atual fica guardado como versão, então você pode desfazer.",
    confirmCancel: "Manter o arquivo atual",
    confirmProceed: "Restaurar",
    failedTitle: "{{name}}: não foi possível carregar",
    failedText: "Seus arquivos não foram afetados.",
    retry: "Tentar de novo",
  },
};
