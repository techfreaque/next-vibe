import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Cotas de cinco horas dos planos de IA",
    weeklyQuotas: "Cotas semanais dos planos de IA",
  },
  tags: { providers: "Provedores de IA" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Remover chave",
    models: "Modelos: {{count}}.",
    more: "Mais provedores: {{group}}",
    connected: "Conectados",
    title: "Provedores de IA",
    description:
      "Todos os provedores de IA em um só lugar: logins, cotas, chaves de API e saldos. O que precisa de atenção vem primeiro.",
    refresh: "Verificar de novo",
    refreshDescription:
      "Consulta todos os provedores de novo em vez de usar os dados do último minuto.",
    subscriptions: "Assinaturas de programação neste servidor",
    subscriptionsHint:
      "Contas Claude, Codex e Antigravity em que rodam os agentes do administrador.",
    servers: "Servidores de IA próprios",
    facts: "Local e contrato",
    editFacts: "Local e contrato",
    quotas: "Cotas",
    keys: "Chaves de API",
    writable: "As chaves podem ser salvas aqui",
    attention: "Precisa de atenção",
    rules: "Regras de uso",
    back: "Voltar",
    signedOut: "Desconectado",
    signedIn: "Conectado",
    signIn: "Entrar",
    signInAgain: "Entrar de novo",
    addAccount: "Adicionar conta",
    addKey: "Adicionar chave",
    replaceKey: "Trocar chave",
    topUp: "Recarregar saldo",
    moreActions: "Mais sobre {{name}}",
    openAccount: "Abrir conta",
    readOnly: "Este servidor lê as chaves do próprio ambiente. Altere por lá.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} créditos",
    lowBelow: "Baixo com {{amount}} ou menos",
    pausedUntil: "Pausado até {{time}}",
    asOf: "Lido em {{time}}",
    search: "Buscar por provedor ou pelo que oferece",
    noMatch: "Nenhum provedor corresponde à busca.",
    states: {
      removed: "Removida, em uso até reiniciar",
      rejected: "Chave recusada",
      empty: "Saldo esgotado",
      paused: "Recusado pelo provedor",
      low: "Saldo baixo",
      unreachable: "Sem resposta",
      restart: "Salva, ativa após reiniciar",
      working: "Funciona",
      saved: "Salva, não testada",
      missing: "Sem chave",
    },
  },
  key: {
    remove: {
      done: "Chave removida. Reinicie o servidor para que ele pare de usá-la.",
      submit: "Remover chave",
      description:
        "A chave é apagada aqui. Depois da próxima reinicialização, os modelos que só este provedor oferece param de responder. No provedor, a chave continua válida até você apagá-la lá.",
      title: "Remover chave do provedor",
    },
    bringsSome: "Modelos com esta chave: {{count}}, entre eles {{models}}.",
    brings: "Esta chave traz: {{models}}.",
    title: "Chave do provedor",
    description:
      "Testa uma chave de API com o provedor e salva. Uma chave recusada não é salva.",
    envKey: "Configuração",
    envKeyDescription:
      "Nome da configuração da chave, por exemplo OPENROUTER_API_KEY.",
    apiKey: "Chave de API",
    apiKeyDescription: "Testada com uma requisição gratuita antes de salvar.",
    provider: "Provedor",
    checked: "Testada pelo provedor",
    balance: "Saldo",
    submit: "Testar e salvar",
    checking: "Testando a chave…",
    saved: "Chave salva.",
    savedWorks: "{{provider}} aceitou a chave. Ela está salva.",
    savedUnchecked:
      "A chave de {{provider}} está salva. Este provedor não tem teste gratuito: a primeira requisição vai mostrar se ela funciona.",
    restart: "Reinicie o servidor para usar a chave.",
    restartInSetup:
      "No fim da configuração, o servidor reinicia e passa a usá-la. Por enquanto, você não precisa fazer mais nada.",
    getKey: "Obter uma chave em {{provider}}",
    errors: {
      unknownProvider: "Nenhum provedor usa esta configuração.",
      rejected:
        "{{provider}} recusou esta chave. Nada foi alterado. Confira se você copiou a chave inteira.",
    },
  },
  accounts: {
    title: "Contas Claude",
    description:
      "Mostra as contas Claude que os agentes podem usar, a cota de cada uma e qual será usada na próxima execução.",
    intro:
      "Cada execução usa a conta que precisa ser gasta mais rápido para chegar a 100% até a renovação semanal. Uma conversa em andamento fica na mesma conta enquanto o cache estiver ativo.",
    refresh: "Medir de novo",
    refreshDescription:
      "Verifica as contas medidas há pelo menos uma hora. Custa uma resposta curta por conta. Uma leitura anterior a um reinício é verificada de imediato.",
    account: "Conta",
    email: "E-mail",
    main: "Conta principal",
    numbered: "Conta {{number}}",
    add: "Adicionar conta",
    next: "Próxima a ser usada",
    signedOut: "Não conectada",
    signInAgain: "Entrar de novo",
    unmeasured: "Sem medição na última hora.",
    providers: {
      "claude-code": "Claude Code",
      codex: "Codex",
      antigravity: "Antigravity",
    },
    signIn: {
      newLink: "Gerar outro link",
      titleFor: "Entrar em {{provider}}",
      provider: "Assinatura",
      providerDescription:
        "Em qual assinatura entrar. Se ficar vazio, Claude Code.",
      finish: "Concluir login",
      finishDescription:
        "Para o Codex: ative depois de digitar o código no site.",
      introSingle:
        "Você recebe um link para entrar com a sua conta. Se já estiver conectado, o novo login substitui o anterior.",
      stepOpenSingle: "1. Abra o link e entre na sua conta.",
      userCode: "Código para o site",
      stepUserCode: "2. Digite este código na página:",
      stepReturn: "3. Volte aqui quando a página avisar que terminou.",
      signedInButton: "Já entrei",
      title: "Entrar em uma assinatura",
      description:
        "Entra no Claude, Codex ou Antigravity, ou adiciona uma conta Claude. Sem código, retorna um link. Depois chame de novo com o código mostrado no navegador ou, no caso do Codex, com finish.",
      accountDescription:
        "Número da conta para entrar de novo. Deixe vazio para adicionar uma nova.",
      intro:
        "Você recebe um link para entrar com a conta que quer adicionar. As outras continuam conectadas.",
      getLink: "Obter link",
      gettingLink: "Obtendo o link…",
      stepOpen: "1. Abra o link e entre com a conta que quer adicionar.",
      openLink: "Abrir página de login",
      stepCode: "2. Copie o código mostrado na página e cole aqui.",
      code: "Código",
      codeDescription:
        "O código do navegador. Vale uma vez e só para o último link.",
      done: "{{account}} está conectada. As próximas execuções já podem usá-la.",
    },
    remove: {
      title: "Remover conta Claude",
      description:
        "Desconecta a conta nesta máquina e apaga as sessões de agente salvas. As conversas ficam.",
      accountDescription: "Número da conta a remover.",
      submit: "Remover",
      done: "Conta removida.",
    },
    errors: {
      waiting:
        "O login ainda não terminou. Digite o código na página e tente de novo.",
      unsupported:
        "O login por aqui não funciona no Windows. Rode o servidor no Linux ou no macOS.",
      noCli: "{{provider}} não está instalado nesta máquina. Instale primeiro.",
      mainAccount:
        "A conta principal já está conectada. Para trocar, rode `claude auth login` no terminal.",
      unknownAccount: "Esta conta não existe.",
      noLink: "{{provider}} não retornou um link. {{detail}}",
      expired: "Este link expirou. Peça um novo.",
      rejected:
        "Não foi possível entrar. {{detail}} Peça um novo link e tente outra vez.",
      duplicate:
        "{{email}} já está conectada. No navegador, troque antes para a outra conta Claude.",
    },
  },
  usage: {
    title: "Uso dos agentes de código",
    description:
      "Confira as cotas semanais e de cinco horas, os horários de renovação e as metas de consumo regular. Veja qual provedor tem mais cota semanal disponível.",
    refresh: "Atualizar cotas dos provedores",
    refreshDescription:
      "Mede o Antigravity na hora. Claude Code e Codex só são verificados se a última leitura tiver pelo menos uma hora. Uma leitura anterior a um reinício é verificada de imediato.",
    weekly: "Semanal",
    fiveHour: "Cinco horas",
    capturedAt: "Hora da leitura",
    snapshotAgeHours: "Idade da leitura em horas",
    stale: "Leitura desatualizada",
    probeError: "A última leitura da cota falhou",
    recommend: "Provedor recomendado",
    unavailable: "Indisponível",
    windowSummary:
      "{{title}} · {{used}}% usados · meta {{target}} · renova {{reset}}",
    windowReset: "{{title}} · reiniciado, ainda não medido",
    windowSummaryNoTarget: "{{title}} · {{used}}% usados · renova {{reset}}",
    snapshot: "Leitura em {{at}}",
    recommended: "Maior saldo na cota semanal: {{provider}}",
    recommendOwner: "Recomendado para o proprietário",
    recommendedOwner: "Recomendação interativa do proprietário: {{provider}}",
    evaluatedAt: "Avaliado em",
    policy: "Política de ritmo",
    reserve: "Reserva do proprietário",
    reserveSummary: "{{percent}}% reserva",
    override: "Substituição ativa",
    overrideActive: "{{mode}} até {{expiresAt}}",
    overrideNone: "Nenhuma",
    status: "Status",
    ceiling: "Teto autônomo {{ceiling}}%",
    manageProviders: "Provedores de IA",
    managePolicy: "Configurar Políticas",
    overrideModes: {
      "free-today": "Livre hoje",
      "burn-until-reset": "Usar até redefinição",
      pause: "Pausado",
    },
    reasons: {
      eligible: "Elegível",
      paused: "Pausado",
      unknown: "Cota desconhecida",
      exhausted: "Esgotado",
      reserve: "Reserva do proprietário",
      pace: "Acima do ritmo",
      source_weekly_budget: "Orçamento semanal atingido",
    },
  },
  errors: {
    validation: {
      title: "Confira os dados",
      description: "Falta um valor ou ele não é válido.",
    },
    network: {
      title: "Sem conexão",
      description: "Não foi possível acessar o servidor.",
    },
    unauthorized: {
      title: "Não conectado",
      description: "Entre para gerenciar os provedores.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Só administradores podem gerenciar provedores.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Este provedor não existe.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível carregar ou salvar os provedores.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo inesperado aconteceu.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas.",
    },
    conflict: {
      title: "Conflito",
      description:
        "As configurações mudaram nesse meio-tempo. Recarregue e tente de novo.",
    },
  },
};
