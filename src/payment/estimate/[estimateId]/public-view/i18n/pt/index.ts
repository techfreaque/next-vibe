import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Item",
    section: "Seção",
    unit: "Unidade",
  },
  category: "Orçamentos",
  tags: {
    payment: "pagamento",
    estimate: "orçamento",
  },
  get: {
    title: "Seu orçamento",
    titleShort: "Orçamento",
    description: "Leia o orçamento e aceite ou recuse online",
    response: {
      id: "ID do orçamento",
      estimateNumber: "Nº do orçamento",
      status: "Status",
      canRespond: "Aguardando sua resposta",
      companyName: "De",
      companyEmail: "E-mail de contato",
      customerName: "Para",
      title: "Assunto",
      currency: "Moeda",
      validUntil: "Válido até",
      sentAt: "Enviado em",
      notes: "Observações",
      terms: "Condições",
      subtotal: "Valor sem impostos",
      taxAmount: "Impostos",
      total: "Total",
      acceptedName: "Aceito por",
      acceptedAt: "Aceito em",
      declineReason: "Motivo da recusa",
      declinedAt: "Recusado em",
      lineId: "ID da linha",
      lineDescription: "Descrição",
      quantity: "Qtd.",
      unitPrice: "Preço unitário",
      taxRate: "Alíquota",
      lineTotal: "Valor",
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Esta ação exige que você esteja conectado",
      },
      validation: {
        title: "Confira os dados",
        description: "Alguns campos estão faltando ou são inválidos",
      },
      server: {
        title: "Erro no servidor",
        description:
          "Algo deu errado do nosso lado. Tente de novo em um minuto",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Aconteceu algo inesperado",
      },
      network: {
        title: "Problema de conexão",
        description: "Verifique sua conexão com a internet e tente de novo",
      },
      forbidden: {
        title: "Link inválido",
        description:
          "Este link do orçamento está errado ou incompleto. Use o link do e-mail",
      },
      notFound: {
        title: "Orçamento não encontrado",
        description: "Este orçamento não existe ou ainda não foi enviado",
      },
      conflict: {
        title: "Orçamento já respondido",
        description: "Este orçamento não pode mais ser alterado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: {
      title: "Orçamento",
      description: "Seu orçamento",
    },
  },
  estimateId: {
    label: "Orçamento",
    description: "O orçamento que este link abre",
  },
  token: {
    label: "Código de acesso",
    description: "O código do link no e-mail do orçamento",
  },
  widget: {
    submit: "Abrir orçamento",
    quote: "Orçamento",
    preparedFor: "Para",
    respondHint:
      "Aceite o orçamento para fechar o pedido, ou recuse e conte o motivo.",
    accept: "Aceitar orçamento",
    decline: "Recusar",
    accepted: "Você aceitou este orçamento.",
    acceptedBy: "Aceito por {{name}} em {{date}}.",
    declined: "Você recusou este orçamento.",
    declinedOn: "Recusado em {{date}}.",
    expired: "Este orçamento expirou.",
    expiredContact: "Precisa de um novo? Escreva para {{email}}.",
  },
};
