import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  possibleDuplicateBookings:
    "Alguns lançamentos podem já ter sido importados. Confira a conta bancária na contabilidade antes de tentar de novo. Nenhum lançamento foi salvo.",
  privacyBeforeImport:
    "Defina as preferências de privacidade antes de visualizar ou importar lançamentos.",
  previewResult: "Resultado da prévia",
  importResult: "Resultado da importação",
  bookingDay: "Data do lançamento: {{date}}",
  bookingWindow: "Período dos lançamentos: de {{from}} a {{to}}",
  providerBookings: "Lançamentos do provedor verificados",
  eligibleBookings: "Lançamentos da empresa aptos para importação",
  savedBookings: "Lançadas",
  previewPrivacyResult:
    "Suas regras de privacidade excluíram os lançamentos descartados. Ao salvar, o sistema vincula os lançamentos a contas a pagar quando há uma correspondência clara.",
  importPrivacyResult:
    "Suas regras de privacidade excluíram os lançamentos descartados. O sistema só vincula lançamentos a contas a pagar quando há uma correspondência clara.",
  setup: "Configurar integração bancária",
  setupHint:
    "Salve a conta contábil e a data inicial. Depois, defina suas preferências de privacidade. O sistema não lê transações nesta etapa.",
  privacyAction: "Definir preferências de privacidade",
  privacyRequired:
    "Salve suas preferências de privacidade antes de consultar as transações bancárias.",
  setupSaved:
    "Integração bancária salva. Agora você pode definir as regras de fornecedores.",
  supplierTotals: "Totais por fornecedor identificado no período",
  errors: {
    validation: {
      title: "Confira os dados",
      description:
        "Escolha uma empresa e uma conta contábil bancária ativa que aceite lançamentos na moeda da empresa.",
    },
    network: {
      title: "Erro de rede",
      description: "Confira sua conexão e tente novamente.",
    },
    unauthorized: {
      title: "Entre na sua conta",
      description: "Entre para usar a conciliação bancária.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Sua função na empresa não permite essa ação.",
    },
    notFound: {
      title: "Lançamento bancário ou conta indisponível",
      description: "Confira a empresa e a conta bancária selecionadas.",
    },
    server: {
      title: "Falha na operação bancária",
      description:
        "Tente novamente. Se a operação falhar, os registros permanecem como estavam.",
    },
    unknown: {
      title: "Erro bancário inesperado",
      description: "Tente novamente.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações continuam neste formulário.",
    },
    conflict: {
      title: "Conflito na conciliação bancária",
      description: "Atualize o extrato e confira o lançamento selecionado.",
    },
  },
  maintenance: "Manutenção da integração bancária",
  maintenanceHint:
    "Exclua dados privados vencidos, avise os titulares antes de a autorização expirar e atualize as integrações com sincronização habilitada.",
  completed: "Integrações atualizadas",
  failedFeeds: "Integrações que precisam de atenção",
  notified: "Lembretes de autorização enviados",
  syncEnabled: "Sincronização bancária diária ativa",
  matchedOnly: "Manter só lançamentos que atendem às regras de fornecedores",
  discardedCount: "Descartados",
  autoMatched: "Vinculados a contas a pagar",
  discardHint:
    "Ligado, movimentações sem regra de empresa são descartadas sem deixar rastro. Deixe desligado: elas esperam 30 dias na caixa de revisão.",
  company: "Empresa",
  account: "Conta contábil bancária",
  start: "Data inicial dos lançamentos",
  daily: "Sincronizar diariamente",
  connect: "Conectar banco",
  review: "Revisar transações",
  held: "Aguardando revisão",
  privateCount: "Privados",
  connected:
    "A primeira importação começa agora. Ela traz até um ano de lançamentos enquanto o banco ainda os disponibiliza.",
  failed: "Não foi possível concluir a conexão. Tente conectar novamente.",
  consentFailure: {
    attemptUnavailable:
      "Este link de acesso ao banco expirou ou já foi usado. Escolha Conectar banco para começar de novo.",
    denied:
      "O acesso ao banco foi cancelado ou recusado. Escolha Conectar banco para tentar outra vez.",
    noLinkedAccounts:
      "O login no banco funcionou, mas nenhuma conta voltou. Se o banco mostrar uma lista de contas, marque pelo menos uma. Se não mostrar, um administrador precisa antes vincular este banco ao aplicativo Enable Banking (Control Panel, Link accounts). Depois conecte de novo.",
    forbidden:
      "Só um administrador da empresa pode conectar um banco. Peça a um administrador.",
    ledgerAccountUnavailable:
      "A conta bancária escolhida no razão está inativa ou não aceita mais lançamentos. Escolha uma conta ativa e conecte de novo.",
    bankMismatch:
      "O banco confirmou outro banco ou outro tipo de conta diferente do escolhido. Escolha exatamente esse banco e Pessoal ou Empresarial, depois conecte de novo.",
    consentExpired:
      "O acesso concedido pelo banco já terminou. Conecte de novo para obter um novo consentimento.",
    providerUnavailable:
      "O banco ou a Enable Banking não respondeu. Aguarde alguns minutos e conecte de novo.",
    providerRejected:
      "A Enable Banking recusou a resposta do banco. Conecte de novo. Se falhar duas vezes, escreva ao suporte com o horário da tentativa.",
    applicationAccessDenied:
      "A Enable Banking negou acesso a esta aplicação. Verifique o status da aplicação e conecte de novo.",
    invalidSession:
      "O banco enviou dados de conta que não conseguimos ler. Registramos a causa. Escreva ao suporte com o horário da tentativa.",
    unexpected:
      "Não foi possível salvar a conexão. Registramos a causa. Tente de novo em alguns minutos.",
  },
  check: "Testar o serviço de conexão bancária",
  active: "Aplicativo ativo para consultar dados de contas.",
  inactive: "Aplicativo inativo para consultar dados de contas.",
  appUnavailable: "Status do aplicativo indisponível.",
  linking:
    "Conecte um banco para importar os lançamentos dele. O que é da empresa vai para a contabilidade, o desconhecido espera sua revisão.",
  pick: "Escolha uma conta para ver uma prévia das transações lançadas.",
  finishPeriod: "Encerrar este período",
  apply: "Confirmar importação",
  previewAction: "Ver prévia da importação",
  dailyHint:
    "Escolha uma data inicial e confira as correspondências com fornecedores antes de confirmar a importação.",
  importFile: "Importar um arquivo",
  title: "Contas bancárias conectadas",
  description: "Seu banco envia as novas transações para cá sozinho.",
  select: "Escolha uma integração bancária",
  preview: "Ver só a prévia",
  sync: "Sincronizar transações bancárias",
  connection: "Conexão bancária",
  consentUntil: "Autorização válida até",
  period: "Período dos lançamentos",
  imported: "Importados",
  skipped: "Já importados",
  unavailable:
    "Esta integração bancária está indisponível. Confira a conexão e as permissões da conta.",
  consent: "A autorização expirou. Renove-a com o banco antes de sincronizar.",
  rateLimit: "O banco está ocupado. Tente de novo mais tarde.",
  invalidResponse:
    "O banco retornou um extrato incompleto. O sistema guardou o ponto de retomada.",
  windowTooLarge:
    "O período tem lançamentos demais. Importe um arquivo de extrato menor.",
  empty: "Nenhuma conta bancária conectada",
  noBookings: "Nenhum lançamento neste período.",
  newBookings: "Novos lançamentos",
  through: "Data do último lançamento importado",
  viewTransactions: "Ver transações importadas",
  connectedTitle: "Banco conectado",
  failedTitle: "Banco não conectado",
  connectAgain: "Conectar de novo",
  bookedInto: "Lança em {{account}}",
  notInBooks: "Ainda fora da sua contabilidade",
  mapHint:
    "Escolha a conta bancária contábil em que esta conta é lançada. A importação começa logo em seguida.",
  mapAction: "Lançar nesta conta",
  importFirst: "Importar histórico",
  importNew: "Importar novas movimentações",
  importRunning: "Importando lançamentos desde {{date}}…",
  importRunningNew: "Importando novas movimentações…",
  importRunningHint: "Leva até um minuto. Você pode continuar nesta página.",
  importFailed: "Importação interrompida",
  nextReview:
    "Próximo passo: marque como empresa ou pessoal as movimentações que suas regras não reconheceram ({{count}}).",
  nextMatch:
    "Próximo passo: concilie as movimentações em aberto com faturas e contas ({{count}}).",
  nextDone:
    "Todas as movimentações importadas estão conciliadas. As novas chegam na próxima importação.",
  reviewAction: "Revisar agora ({{count}})",
  matchAction: "Conciliar movimentações ({{count}})",
  balances: {
    title: "Conferência do saldo bancário",
    titleShort: "Conferência de saldo",
    description:
      "Compara o saldo informado pelo banco com a sua contabilidade, dia a dia. Pagamentos privados contam só como total diário.",
    from: "De",
    to: "Até",
    feeds: "Contas bancárias",
    rangeInvalid:
      "Escolha uma data inicial antes da final, com no máximo 400 dias de diferença.",
    booksInto: "Lança em {{account}}",
    latest: "Saldo bancário {{amount}} em {{date}}",
    types: {
      CLBD: "Saldo de fechamento do dia",
      ITBD: "Lançado até agora nesse dia",
      XPCD: "Inclui pagamentos ainda pendentes",
    },
    noBalance:
      "Ainda não há saldo salvo. A próxima sincronização com o banco vai lê-lo.",
    needTwo:
      "A conferência começa quando houver saldos de dois dias diferentes. A sincronização diária salva um por dia.",
    mismatchSummary:
      "Dias com diferença: {{count}}. Nesse dia falta um lançamento ou há um errado.",
    allMatch: "Todos os dias batem. Banco e contabilidade estão de acordo.",
    table: "Conferência diária do saldo de {{name}}",
    columns: {
      day: "Dia",
      balance: "Saldo bancário",
      bankChange: "Variação no banco",
      ledgerChange: "Lançado",
      privateSum: "Privado",
      notBooked: "Ainda não lançado",
      difference: "Resultado",
    },
    total: "{{from}} a {{to}}",
    compact: "Banco {{bank}} · lançado {{booked}} · privado {{private}}",
    matches: "Bate",
    off: "Diferença de {{amount}}",
    formula:
      "Variação no banco = lançado + privado + ainda não lançado. Ainda não lançado são movimentos bancários sem lançamento e pagamentos que aguardam a sua decisão.",
    noFeeds: "Nenhuma conexão bancária",
    noFeedsHint:
      "Conecte um banco em Contas bancárias. A conferência começa com a primeira sincronização.",
    openCheck: "Conferir saldos",
  },
  wallet: {
    title: "Ler carteira de cripto",
    description:
      "Leva suas transações de cripto da Revolut para a revisão. Nada é contabilizado.",
    from: "A partir de",
    action: "Ler carteira",
    read: "Transações lidas",
    new: "Novas",
    known: "Já em revisão ou decididas",
    unpriced: "Sem valor em EUR",
    notConfigured:
      "Esta conexão bancária não tem uma carteira de cripto configurada.",
    checkInput: "Escolha uma data inicial que não esteja no futuro.",
    refused:
      "A Revolut recusou a chave da carteira. Confira se ela está ativa e pode ler transações.",
    unavailable:
      "A Revolut não devolveu a lista completa. Nada foi salvo. Tente de novo em alguns minutos.",
  },
};
