import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "A fatura corrigida chegou",
  description:
    "Informe a fatura corrigida do fornecedor. Assim o IVA é devolvido no mês certo.",
  billId: "Fatura",
  documentNumber: "Número da fatura corrigida",
  documentNumberPlaceholder: "Como está no documento",
  receivedOn: "Recebida em",
  amount: "IVA a devolver",
  bookedOn: "Lançado em",
  submit: "Lançar a correção",
  back: "Voltar",
  openBill: "Abrir fatura",
  success: {
    title: "Correção de IVA lançada",
    description: "Ela conta na declaração de IVA do mês em que foi lançada.",
  },
  waiting: {
    title: "Falta a fatura corrigida",
    text: "O desconto do fornecedor reduz o IVA que você deduziu. {{amount}} são devolvidos no mês em que a fatura corrigida chegar. Se não chegar, são lançados em {{date}}.",
  },
  booked: {
    withDocument:
      "{{amount}} de IVA devolvidos em {{date}}, com a fatura corrigida {{number}}.",
    withoutDocument:
      "{{amount}} de IVA devolvidos em {{date}}. Até esse dia não tinha chegado nenhuma fatura corrigida.",
  },
  nothingWaiting: "Nenhuma correção de IVA está pendente nesta fatura.",
  invalidDay: "Escolha um dia entre o pagamento de {{date}} e hoje.",
  closedPeriod:
    "Este IVA pertence a {{date}}, mas esse período está fechado. Reabra o período e lance a correção de novo.",
  overdue: {
    title: "Lançar correções de IVA vencidas",
    description:
      "Lança o IVA de descontos e baixas cuja fatura corrigida não chegou a tempo.",
    booked: "Correções lançadas",
    blocked: "Paradas por um período fechado",
  },
  errors: {
    unauthorized: {
      title: "Não autorizado",
      description: "É preciso entrar",
    },
    validation: {
      title: "Erro de validação",
      description: "Informe o número e o dia em que o documento chegou",
    },
    server: {
      title: "Erro do servidor",
      description: "Ocorreu um erro interno",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você precisa da função de contador para corrigir o IVA",
    },
    notFound: {
      title: "Não encontrada",
      description: "Fatura não encontrada",
    },
    conflict: {
      title: "Conflito",
      description: "Nenhuma correção de IVA está pendente nesta fatura",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Há alterações não salvas",
    },
  },
  tags: {
    payment: "pagamento",
    bill: "fatura de fornecedor",
  },
};
