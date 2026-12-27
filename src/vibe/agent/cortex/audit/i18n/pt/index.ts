import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Verificar todos os arquivos",
    titleShort: "Verificar arquivos",
    description: "Verifica cada arquivo de uma pasta ou de todo o Cortex. O servidor indica os arquivos, guarda um resultado para cada um e faz a conta. Leia o arquivo inteiro, envie o resultado e repita até não sobrar nenhum.",
    tags: { cortex: "Cortex" },
    status: { loading: "Verificando...", done: "Verificado" },
    fields: {
      path: { label: "Pasta", description: "Pasta a verificar. / inclui memórias, documentos, habilidades, favoritos e tarefas." },
      findings: { label: "Resultados", description: "Uma entrada por arquivo lido por inteiro: caminho e resultado." },
      findingsFrom: { label: "Resultados a partir do número", description: "Ler os resultados salvos a partir desta posição." },
      restart: { label: "Começar de novo", description: "Descartar os resultados anteriores e verificar tudo outra vez." },
    },
    state: { complete: "Todos os {{total}} arquivos foram verificados.", open: "{{done}} de {{total}} arquivos verificados. Faltam: {{open}}." },
    rejected: { partly: "Lido só em parte. Leia o resto primeiro.", changed: "O arquivo mudou depois da leitura. Leia de novo.", unread: "Ainda não foi lido nesta conversa.", missing: "Esse arquivo não existe nesta pasta." },
    response: {
      filesDone: { content: "Verificados" },
      filesTotal: { content: "Arquivos" },
      complete: { text: "Tudo verificado" },
      note: { content: "Estado" },
      file: { content: "Arquivo" },
      read: { text: "Lido" },
      reason: { content: "Motivo" },
      finding: { content: "Resultado" },
    },
    errors: {
      onlyInChat: "Só é possível verificar arquivos em uma conversa.",
      notCounted: "Esta pasta não é contada. Escolha /, /memories, /documents, /skills, /favorites ou /tasks.",
      validation: { title: "Pedido inválido", description: "Confira a pasta e os resultados" },
      network: { title: "Sem conexão", description: "Os resultados não foram salvos. Confira sua conexão." },
      unauthorized: { title: "Entre primeiro", description: "Entre para verificar seus arquivos" },
      forbidden: { title: "Não permitido", description: "Você não pode verificar esses arquivos" },
      notFound: { title: "Não encontrada", description: "Essa pasta não existe" },
      server: { title: "Não salvo", description: "O servidor não conseguiu salvar os resultados" },
      unknown: { title: "Não salvo", description: "Algo inesperado aconteceu" },
      unsavedChanges: { title: "Alterações não salvas", description: "Salve ou descarte suas alterações primeiro" },
      conflict: { title: "Conflito", description: "Tente de novo" },
    },
    success: { title: "Salvo", description: "Os resultados ficam nesta conversa" },
  },
};
