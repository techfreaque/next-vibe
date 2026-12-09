import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Conectar um banco",
  description:
    "Somente leitura. Escolha o banco, confirme a conta contábil e autorize no banco. A importação começa quando você voltar.",
  company: "Empresa",
  ledgerAccount: "Conta bancária na contabilidade",
  bankCountry: "País do banco",
  bankName: "Nome do banco",
  psu: "Tipo de acesso ao banco",
  personal: "Conta bancária pessoal",
  business: "Empresarial",
  start: "Iniciar autorização no banco",
  ready: "Tudo pronto para autorizar",
  continueDescription:
    "Confira o banco e a conta contábil selecionados antes de continuar.",
  starting: "Iniciando autorização…",
  authorize: "Continuar no seu banco",
  unavailable:
    "Não foi possível iniciar a autorização no banco. Tente de novo em instantes.",
  bankUnavailable:
    "Esse banco não está disponível para o país ou tipo de acesso selecionado. Volte e confira suas escolhas.",
  invalidAuthorizationResponse:
    "A Enable Banking não retornou um link de autorização válido. Tente de novo ou fale com o administrador.",
  redirectNotRegistered:
    "A URL de retorno não está cadastrada na Enable Banking. Peça ao administrador para cadastrá-la no painel de controle.",
  applicationAccessDenied:
    "A Enable Banking negou o acesso ao aplicativo. Peça ao administrador para verificar a ativação e as permissões no painel de controle.",
  noLinkedAccounts:
    "A Enable Banking exige uma conta vinculada. Vincule sua conta bancária ao aplicativo pelo painel de controle e tente de novo.",
  authorizationRequestRejected:
    "A Enable Banking recusou o pedido de autorização. Peça ao administrador para conferir os dados do pedido no painel de controle.",
  forbidden: "Você não tem acesso a esta empresa e a esta conta bancária.",
  invalidAccount: "A autorização bancária está indisponível ou expirou.",
  expiryTitle: "A autorização bancária expira em breve",
  bankStep: "1 de 4 · Escolha seu banco",
  ledgerStep: "2 de 4 · Escolha a conta contábil",
  authorizeStep: "3 de 4 · Autorize o acesso para leitura",
  next: "Escolher conta contábil",
  back: "Voltar à seleção de banco",
  createAccount: "Criar nova conta bancária contábil",
  noLedger:
    "Esta empresa ainda não tem conta bancária contábil. Já preparamos uma.",
  search: "Buscar seu banco",
  noBanks: "Nenhum banco encontrado. Tente outro nome, país ou tipo de acesso.",
  loading: "Carregando a lista de bancos…",
  unconfigured:
    "Peça ao administrador do servidor para configurar o ID do aplicativo e a chave de assinatura da Enable Banking.",
  directoryUnavailable:
    "A lista de bancos está indisponível. Tente carregá-la de novo.",
  retry: "Tentar de novo",
  newLedgerName: "Banco {{bank}}",
  ledgerHint: "Cada movimentação deste banco é lançada nesta conta contábil.",
  ledgerSuggested: "Sugerida porque o nome combina com o seu banco.",
  ledgerCode: "Código da conta",
  ledgerName: "Nome da conta",
  creatingLedger: "Criando…",
  createLedgerAction: "Criar e usar",
  cancel: "Cancelar",
  authorizeHint:
    "Seu banco abre nesta aba. Depois de liberar o acesso de leitura, você volta para cá e a importação começa sozinha.",
  accountNumber: "Conta {{ordinal}}",
  accountTypes: {
    current: "Conta corrente",
    savings: "Conta poupança",
    card: "Conta cartão",
    loan: "Conta de empréstimo",
  },
};
