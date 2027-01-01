import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "contabilidade",
  title: "Inspeção fiscal",
  titleShort: "Inspeção fiscal",
  description:
    "Tudo o que as finanças pedem ao inspecionar um exercício: os dados para o programa delas, um rascunho da documentação de processos e o que convém esclarecer antes.",
  company: "Empresa",
  year: "Início do exercício",
  from: "De",
  to: "Até",
  checksTitle: "Esclarecer antes da inspeção",
  checksHint:
    "Estes pontos surgem em todas as inspeções. 0 significa: verificado e em ordem.",
  notesTitle: "Bom saber",
  none: "Nada encontrado",
  show: "Mostrar",
  back: "Voltar",
  invoiceGaps: "Números de fatura em falta",
  invoiceGapsHint: "Descobre o que aconteceu a cada número e anota.",
  invoiceRepeats: "Números de fatura repetidos",
  invoiceRepeatsHint:
    "Cada número só pode existir uma vez. Anula uma das duas faturas.",
  entryGaps: "Números de lançamento em falta",
  entryGapsHint: "Anota porque é que o número não tem lançamento.",
  unbalanced: "Lançamentos que não batem certo",
  unbalancedHint:
    "Débito e crédito são diferentes. Anula o lançamento e regista-o de novo.",
  billsWithoutOriginal: "Faturas de compra lançadas sem ficheiro",
  billsWithoutOriginalHint: "Carrega a fatura recebida no documento.",
  drafts: "Lançamentos ainda por confirmar",
  draftsHint: "Confirma-os ou apaga-os. Não estão nos dados da inspeção.",
  openPeriods: "Meses ainda abertos",
  openPeriodsHint: "Fecha-os para que ninguém lance neles por engano.",
  lateEntries: "Lançados tarde",
  lateEntriesHint:
    "Confirmados depois do fim do mês seguinte. O inspetor pode perguntar porquê.",
  corrections: "Lançamentos anulados",
  correctionsHint:
    "Os dois lançamentos ficam nos livros e remetem um para o outro.",
  reopened: "Meses fechados e reabertos",
  reopenedHint: "Os dados dizem quem o fez, quando e porquê.",
  tillSales: "Lançamentos da caixa",
  tillSalesHint:
    "Esta caixa não tem dispositivo de segurança certificado (TSE) nem exportação DSFinV-K. O inspetor precisa também dos dados da tua caixa certificada.",
  dataTitle: "Dados para a inspeção",
  dataHint:
    "Um ZIP com contas, lançamentos, faturas, compras, períodos e livro de caixa do exercício. O ficheiro index.xml descreve cada ficheiro para o programa das finanças. És tu que o entregas.",
  dataButton: "Transferir dados",
  documentationTitle: "Documentação de processos",
  documentationHint:
    "Um rascunho em alemão com as definições da tua empresa. As partes a amarelo preenches tu. Pede ao teu consultor fiscal que o leia.",
  documentationButton: "Transferir rascunho",
  preparing: "A preparar …",
  ready: "O ficheiro está nas tuas transferências.",
  download: "Transferir outra vez",
  filename: "Ficheiro",
  part: "O que criar",
  exportTitle: "Criar ficheiros para uma inspeção fiscal",
  exportDescription:
    "Cria os dados de um exercício para uma inspeção fiscal alemã ou o rascunho da documentação de processos.",
  unsupported:
    "As finanças deste país não usam o formato alemão. Entrega antes o diário como ficheiro.",
  openJournalExport: "Abrir exportação do diário",
  tooMany:
    "Este exercício tem lançamentos a mais para um só ficheiro. Escreve ao suporte e exportamo-lo por partes.",
  errorInvalid: "Verifica os dados introduzidos.",
  errorForbidden: "Precisas do papel de contabilista nesta empresa.",
  errorNotFound: "Esta empresa não existe.",
  errorServer: "Não funcionou. Tenta outra vez.",
  errorUnsaved: "Tens alterações por guardar.",
};
