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
  savedBookings: "Lançamentos salvos",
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
  matchedOnly: "Manter só lançamentos que atendem às regras de fornecedores",
  discardedCount: "Descartados",
  autoMatched: "Vinculados a contas a pagar",
  discardHint:
    "O sistema descarta os lançamentos sem correspondência e não guarda os dados. Desative esta opção para usar a caixa de revisão privada.",
  company: "Empresa",
  account: "Conta contábil bancária",
  start: "Data inicial dos lançamentos",
  daily: "Sincronizar diariamente",
  connect: "Conectar banco",
  review: "Revisar transações",
  held: "Aguardando revisão",
  privateCount: "Privados",
  connected:
    "4 de 4 · Acesso autorizado. Escolha a conta que você quer conectar à sua contabilidade.",
  failed: "Não foi possível concluir a conexão. Tente conectar novamente.",
  check: "Verificar aplicativo",
  active: "Aplicativo ativo para consultar dados de contas.",
  inactive: "Aplicativo inativo para consultar dados de contas.",
  appUnavailable: "Status do aplicativo indisponível.",
  linking:
    "Selecione Conectar banco para autorizar o acesso de leitura. Você poderá revisar suas regras de privacidade antes da primeira importação.",
  pick: "Escolha uma conta para ver uma prévia das transações lançadas.",
  finishPeriod: "Encerrar este período",
  apply: "Confirmar importação",
  previewAction: "Ver prévia da importação",
  dailyHint:
    "Escolha uma data inicial e confira as correspondências com fornecedores antes de confirmar a importação.",
  title: "Contas bancárias conectadas",
  description:
    "Veja uma prévia ou importe as transações lançadas em uma conta bancária com acesso autorizado.",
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
};
