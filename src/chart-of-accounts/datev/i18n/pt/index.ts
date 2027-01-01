import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Entregar à contabilidade",
  titleShort: "Contabilidade",
  description:
    "Um só download com lançamentos, clientes, fornecedores e documentos no formato DATEV.",
  company: "Empresa",
  from: "De",
  to: "Até",
  unsupported:
    "O DATEV trabalha com os planos de contas alemães SKR03 e SKR04. Esta empresa usa outro, por isso entregue a exportação do diário.",
  openJournalExport: "Abrir a exportação do diário",
  back: "Voltar",
  tag: "DATEV",
  numbersTitle: "Os números do seu contador",
  numbersHint:
    "Peça os dois números ao seu contador. Você os preenche só uma vez.",
  consultantNumber: "Número do escritório (Beraternummer)",
  clientNumber: "Número do cliente (Mandantennummer)",
  accountLength: "Dígitos por conta",
  accountLengthHint: "O normal são 4. Escolha mais só se o contador pedir.",
  save: "Salvar",
  saved: "Salvo",
  accountsTitle: "Contas que o contador não conhece",
  accountsHint:
    "A sua contabilidade tem algumas contas próprias. Diga uma vez para qual conta DATEV vai cada uma. Na dúvida, pergunte ao contador.",
  datevAccount: "Conta DATEV",
  missingTitle: "Antes de enviar",
  complete: "Não falta nada.",
  show: "Ver",
  missingNumbers: "Faltam os dois números do seu contador.",
  missingAccounts: "Contas sem conta DATEV: {{count}}",
  missingEuro:
    "Lançamentos sem valor em euros: {{count}}. Informe antes a taxa de câmbio.",
  missingEntries: "Não há lançamentos registrados neste período.",
  missingTooMany:
    "São lançamentos demais para um só arquivo. Escolha um período menor.",
  draftEntries: "Lançamentos em rascunho: {{count}}. Não estão no download.",
  openBills:
    "Faturas de fornecedores não aprovadas: {{count}}. Não estão no download.",
  draftInvoices: "Faturas em rascunho: {{count}}. Não estão no download.",
  billsWithoutFile:
    "Faturas de fornecedores sem documento: {{count}}. O contador vai pedir.",
  withoutPartner:
    'Lançamentos sem cliente ou fornecedor: {{count}}. Vão para a conta coletiva "Diverse".',
  separateTax:
    "Lançamentos em que o imposto não bate com os valores: {{count}}. Vão linha por linha. Avise o contador.",
  rounding:
    "O DATEV calcula o imposto por conta própria. Com o arredondamento, pode haver diferença de {{amount}} no total.",
  postedSince:
    "Lançamentos adicionados desde a última entrega deste período: {{count}}",
  contentsTitle: "No download",
  bookings: "Lançamentos",
  partners: "Clientes e fornecedores",
  documents: "Documentos",
  contentsHint:
    "O ZIP traz três arquivos DATEV (lançamentos, clientes e fornecedores, nomes das contas) e um segundo ZIP com os documentos para o DATEV Belege online.",
  prepare: "Criar o download",
  preparing: "Criando o download",
  download: "Salvar o arquivo",
  ready: "O arquivo está pronto. Salve e envie ao seu contador.",
  blocked: "Complete antes o que falta acima.",
  historyTitle: "Entregue até agora",
  exportTitle: "Criar os arquivos DATEV",
  exportDescription:
    "Cria os arquivos DATEV de um período e registra a entrega.",
  settingsTitle: "Salvar os números do contador",
  settingsDescription:
    "Salva os números do contador e a conta DATEV de cada conta própria da empresa.",
  filename: "Nome do arquivo",
  contents: "Arquivo",
  invalidRange:
    "O período deve ficar dentro de um exercício e terminar depois do início.",
  wrongAccount: "{{account}} não é uma conta DATEV. Digite quatro algarismos.",
  numbersFull:
    "Não há mais números de conta livres para clientes ou fornecedores.",
  documentFailed:
    "Não foi possível ler o documento de {{number}}, por isso nada foi criado. Abra e confira.",
  tooLarge:
    "Os documentos deste período passam de 60 MB. Escolha um período menor.",
  errorInvalid: "Confira o que você digitou.",
  errorForbidden: "Você precisa de acesso de contador nesta empresa.",
  errorNotFound: "Esta empresa não foi encontrada.",
  errorServer: "Não funcionou. Tente de novo.",
  errorUnsaved: "As suas alterações ainda não foram salvas.",
  importTitle: "Lançar registros da sua contabilidade",
  importDescription:
    "Lê um arquivo DATEV de lançamentos (EXTF) da sua contabilidade, mostra cada um e registra tudo depois que você confirma.",
  importSection: "Lançamentos da sua contabilidade",
  importSectionHint:
    "Recebeu um arquivo DATEV com lançamentos de fechamento ou salários? Confira aqui e registre.",
  importFile: "Arquivo DATEV",
  importFileHint:
    "O arquivo de lançamentos da contabilidade em base64. O nome costuma começar com EXTF_Buchungsstapel.",
  importChoose: "Escolher o arquivo",
  importOther: "Escolher outro arquivo",
  importDrop: "Costuma se chamar EXTF_Buchungsstapel….csv",
  importEnter: "Registrar os lançamentos",
  importEntering: "Registrando os lançamentos",
  importEntered: "Registrado",
  importKnown: "Já estão nos seus livros: {{count}}. Ficam de fora.",
  importNewAccounts: "Estas contas entram no seu plano de contas:",
  importDone: "Os lançamentos estão nos seus livros: {{count}}",
  importShow: "Ver os lançamentos",
  importCheck: "Verificação do arquivo",
  importRows: "Lançamentos no arquivo",
  importMore: "Aparecem os primeiros {{count}}.",
  importTaxNote:
    "O imposto destes lançamentos não entra na sua declaração de IVA. Combine com seu contador quem o declara.",
  importOpenItems:
    "Os pagamentos do arquivo não quitam faturas em aberto. Concilie no banco.",
  importDay: "Data",
  importText: "Texto",
  importDebit: "Débito",
  importCredit: "Crédito",
  importAmount: "Valor",
  importTax: "Imposto",
  importNotDatev:
    "Este não é um arquivo DATEV. Peça à contabilidade os lançamentos no formato DATEV.",
  importOtherKind:
    "Este arquivo DATEV contém {{kind}}, não lançamentos. Peça o arquivo de lançamentos.",
  importTooMany:
    "Um arquivo pode ter no máximo {{max}} lançamentos. Peça períodos mais curtos.",
  importBlocked:
    "Estes lançamentos ainda não podem ser registrados. Confira o arquivo para ver por quê.",
  importTooLarge: "O arquivo passa de 4 MB.",
  issueClient: "O arquivo é de outro cliente ({{values}}). Confira se é o seu.",
  issueChart:
    "O arquivo usa {{values}}, seus livros o outro plano. Peça um arquivo no seu plano.",
  issueImported: "Você já registrou este arquivo.",
  issueUnreadable: "Linhas sem valor, conta ou data válidos: {{values}}",
  issueEuro: "Linhas em outra moeda sem valor em euros: {{values}}",
  issueAccounts:
    "Estas contas faltam nos seus livros: {{values}}. Adicione ao plano de contas e escolha o arquivo de novo.",
  issueKeys:
    "Códigos de imposto que não sabemos registrar, linha (código): {{values}}. Peça essas linhas com contas de imposto separadas.",
  issuePeriod: "Não há período aberto para estes dias: {{values}}",
};
