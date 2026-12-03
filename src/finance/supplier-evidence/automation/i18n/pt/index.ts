import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Rotina de custos de fornecedores",
  description:
    "Busque documentos de fornecedores e contabilize as faturas recebidas com os tributos já conferidos.",
  company: "Empresa",
  preview: "Somente prévia",
  from: "Data inicial (YYYY-MM-DD)",
  through: "Data final (YYYY-MM-DD)",
  scanMailbox: "Buscar na caixa de e-mail de faturas",
  mailLimit: "Limite de mensagens na busca",
  reviewedBills: "Aprovações de faturas conferidas",
  result: "Resumo da execução",
  providerBindings: "Vínculos com provedores",
  monitoringReadings: "Leituras de monitoramento excluídas",
  providerDocuments: "Documentos de provedores arquivados",
  prepaidFunding: "Registros de recarga pré-paga",
  processorFeeSources: "Taxas de processamento verificadas",
  processorFeesWithoutBill:
    "Taxas de processamento sem documento do fornecedor",
  processorFeesWithAmbiguousOwner:
    "Taxas de processamento sem vínculo claro com uma empresa",
  mailbox: "Caixa de e-mail",
  scanned: "Mensagens verificadas",
  newDrafts: "Novos rascunhos",
  existing: "Rascunhos existentes",
  review: "Documentos a conferir",
  skipped: "Mensagens ignoradas",
  limitReached: "Limite de busca atingido",
  eligible: "Aprovações elegíveis",
  posted: "Faturas contabilizadas",
  replayed: "Já contabilizadas",
  blocked: "Bloqueadas",
  disabled: "Desativado",
  errors: {
    fields:
      "Escolha uma empresa e informe datas válidas. Para processar um período anterior, liste as faturas conferidas e desative a busca na caixa de e-mail.",
    forbidden: "Só o proprietário da empresa pode executar essa rotina.",
    read: "Não foi possível concluir a rotina de custos de fornecedores.",
    conflict: "O comprovante contábil conflita com um documento existente.",
  },
};
