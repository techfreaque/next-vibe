import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Importação contábil",
  description:
    "Confira as faturas recebidas de uma exportação POHODA XML 2.0 e crie rascunhos a pagar.",
  company: "Empresa",
  currency: "Moeda contábil de origem",
  currencyHelp:
    "Informe a moeda dos valores nacionais da exportação, como EUR ou CZK.",
  file: "Arquivo XML do POHODA",
  base64: "Arquivo XML codificado em Base64",
  preview: "Pré-visualizar importação",
  review: "Revisão da importação",
  reviewHelp:
    "Os totais incluem os documentos cujos itens conferem com o resumo. Revise cada documento antes de criar o rascunho.",
  sourceUnit: "Número de registro da empresa de origem",
  pack: "ID do lote de exportação",
  sourceCount: "Documentos de origem",
  reconciledCount: "Documentos conferidos",
  readyCount: "Prontos para importar",
  appliedCount: "Rascunhos criados",
  bookNumber: "Número do documento no POHODA",
  date: "Data da fatura",
  dueDate: "Vencimento",
  vendor: "Fornecedor correspondente",
  kind: "Tipo de documento",
  receivedInvoice: "Fatura recebida",
  sourceId: "ID do documento de origem",
  net: "Valor líquido",
  tax: "Imposto",
  gross: "Total",
  apply: "Criar rascunho da fatura",
  applyHelp:
    "Crie um rascunho desta fatura na empresa selecionada. O lançamento contábil e o pagamento são etapas separadas.",
  confirm: "Confirmar criação",
  cancel: "Cancelar",
  applied: "Rascunho criado",
  appliedHelp:
    "O rascunho está vinculado ao documento de origem e aos totais conferidos.",
  openBill: "Abrir fatura",
  token: "Token de revisão",
  buyer: "Comprador",
  supplierTaxId: "Identificadores fiscais do fornecedor",
  taxDate: "Data fiscal",
  accountingDate: "Data de lançamento",
  lineItems: "Itens da fatura",
  issues: {
    fields:
      "Faltam dados obrigatórios da fatura ou identificadores das partes, ou os dados são inconsistentes.",
    kind: "Este tipo de documento fica fora da importação de faturas recebidas.",
    date: "Confira as datas da fatura, do imposto, do lançamento contábil e do vencimento.",
    amount:
      "Os valores dos itens, o imposto ou os totais do documento não fecham.",
    mapping:
      "A fatura contém um campo, uma referência ou uma regra fiscal que a importação não aceita.",
    duplicate:
      "A exportação contém outro documento com o mesmo identificador de fatura.",
    vendor:
      "Os identificadores fiscais precisam indicar um único fornecedor ativo desta empresa.",
    currency:
      "O rascunho exige uma moeda aceita que coincida com a moeda da empresa.",
    conflict:
      "Um rascunho ou uma importação existente entra em conflito com esta fatura.",
  },
  errors: {
    format:
      "Escolha uma exportação compatível de faturas POHODA 2.0 em UTF-8 ou Windows-1250.",
    company:
      "O número de registro da exportação precisa corresponder ao da empresa selecionada.",
    file: "Escolha um arquivo XML de até 512 KiB.",
    review:
      "Gere a prévia novamente e confirme o rascunho após revisar os dados.",
    conflict:
      "Esta fatura entra em conflito com uma fatura ou um registro de origem existente.",
    forbidden: "Você precisa de permissão contábil nesta empresa.",
    server: "Não foi possível concluir a importação contábil.",
  },
  band: {
    none: "Sem IVA",
    low: "Alíquota reduzida",
    high: "Alíquota padrão",
    third: "Terceira alíquota",
  },
};
