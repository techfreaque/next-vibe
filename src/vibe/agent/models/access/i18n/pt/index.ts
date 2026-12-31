import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Modelos aprovados",
  description:
    "Escolha quais modelos de IA podem ser usados, por todos ou por função, e quais começam quando ninguém escolheu um.",
  revision: "Versão destas configurações",
  saved: "Salvo. Vale a partir do próximo pedido.",
  unsaved: "Ainda não salvo",
  scope: {
    title: "Quais modelos podem ser usados?",
    all: "Todos os que funcionam aqui",
    allHint:
      "Modelos novos ficam disponíveis assim que um provedor os oferece.",
    selected: "Só os que eu escolher",
    selectedHint:
      "Vale para chat, API, agentes, imagens e som, inclusive para administradores. Você pode abrir cada modelo só para certas funções.",
  },
  kinds: {
    chat: "Chat",
    image: "Imagens",
    video: "Vídeo",
    music: "Música",
    voice: "Leitura em voz alta",
    transcription: "Ditado",
    sound: "Efeitos sonoros",
    enlarge: "Ampliar imagens e vídeos",
    search: "Busca em notas e arquivos",
  },
  defaults: {
    title: "Modelos padrão",
    hint: "Começam quando a pessoa não escolheu um modelo.",
    automatic: "Automático: {{model}}",
    none: "Nenhum modelo aprovado",
    search: "Buscar modelo",
  },
  list: {
    title: "Modelos",
    search: "Buscar por modelo ou provedor",
    allKinds: "Todos",
    provider: "Provedor",
    allProviders: "Todos os provedores",
    approvedOnly: "Só aprovados",
    count: "{{approved}} de {{total}} aprovados",
    approveShown: "Aprovar todos os exibidos",
    removeShown: "Remover todos os exibidos",
    approve: "Aprovar {{model}}",
    everyone: "Todos",
    mixed: "Varia por modelo",
    whoShown: "Quem pode usar os modelos aprovados exibidos",
    who: "Quem pode usar {{model}}",
    noProvider: "Falta a chave de um provedor deste modelo",
    empty: "Nenhum modelo corresponde à busca.",
    nothingRuns: "Nenhum modelo funciona aqui ainda",
    nothingRunsHint:
      "Conecte primeiro um provedor. Os modelos dele aparecem aqui.",
    connect: "Conectar um provedor",
    showMore: "Mostrar mais {{count}}",
  },
  save: {
    title: "Salvar modelos aprovados",
    description:
      "Defina quais modelos podem ser usados e quais são os padrões. Omita o que deve ficar como está.",
    submit: "Salvar",
    discard: "Descartar",
    onlyApproved:
      "True: só os modelos aprovados funcionam. False: todo modelo que funciona aqui é permitido.",
    approved:
      "A lista completa de modelos aprovados. Sem funções, todos podem usar.",
    defaults:
      "Id do modelo por tarefa (chat, image, video, music, voice, transcription). Null volta ao automático.",
    expectedRevision:
      "A versão lida antes. Se alguém mudou as configurações desde então, nada é salvo.",
  },
  errors: {
    chatApprovalNeeded:
      "Chats novos precisam de um modelo que todos possam usar. Aprove um modelo de chat para todos na lista abaixo.",
    invalid: "Confira os modelos escolhidos.",
    failed:
      "Não foi possível carregar ou salvar as configurações. Tente de novo.",
    adminsOnly: "Só administradores podem mudar isto.",
    changed:
      "Alguém mudou estas configurações nesse meio-tempo. Recarregue a página e tente de novo.",
    unknownModel: "Não existe um modelo chamado {{model}} aqui.",
    nothingApproved: "Aprove primeiro pelo menos um modelo.",
    defaultNotApproved:
      "{{model}} não pode ser o padrão. Aprove-o primeiro para todos.",
    chatDefaultNeeded:
      "Chats novos precisam de um modelo que todos possam usar. Escolha um como padrão para o chat.",
  },
};
