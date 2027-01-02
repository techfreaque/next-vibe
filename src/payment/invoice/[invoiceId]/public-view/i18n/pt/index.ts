import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Item",
    section: "Seção",
    unit: "Unidade",
  },
  category: "Pagamentos",
  tags: { payment: "pagamento", invoice: "Fatura" },
  get: {
    title: "Ver fatura",
    titleShort: "Ver fatura",
    description: "Consulte a fatura pública pelo link com token de segurança",
    form: {
      title: "Fatura",
      description: "Confira os detalhes da sua fatura",
    },
    response: {
      id: "ID da fatura",
      invoiceNumber: "Número da fatura",
      currency: "Moeda",
      status: "Status",
      amount: "Valor",
      dueDate: "Vencimento",
      notes: "Observações",
      createdAt: "Data de emissão",
      companyName: "Empresa",
      companyEmail: "E-mail da empresa",
      paymentUrl: "Link para pagamento online",
      bankIban: "IBAN",
      bankBic: "BIC",
      qrKind: "Padrão do QR Code de pagamento",
      qrSvg: "QR Code de pagamento",
      lineId: "ID do item",
      lineDescription: "Descrição",
      productId: "Produto",
      quantity: "Quantidade",
      unitPrice: "Preço unitário",
      taxRate: "Alíquota",
      taxAmount: "Imposto",
      lineTotal: "Total do item",
      sortOrder: "Ordem",
      lineCreatedAt: "Criação",
      lineUpdatedAt: "Atualização",
    },
    errors: {
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      validation: {
        title: "Link inválido",
        description:
          "O link da fatura é inválido ou está com formato incorreto",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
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
        description: "O link da fatura é inválido ou expirou",
      },
      notFound: {
        title: "Não encontrado",
        description: "Fatura não encontrada",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito no status da fatura",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
    },
    success: { title: "Fatura", description: "Detalhes da sua fatura" },
  },
  invoiceId: {
    label: "ID da fatura",
    description: "Fatura que você quer consultar",
  },
  token: {
    label: "Token de acesso",
    description: "Token de acesso seguro enviado no e-mail da fatura",
  },
  widget: {
    submit: "Ver fatura",
    payOnline: "Pagar online",
    noLongerValid: "Esta fatura não é mais válida",
    noLongerValidHint:
      "O emissor a cancelou. Não pague. Dúvidas? Fale com a empresa que a enviou.",
    bankTransfer: "Transferência bancária",
    scanToPay: "Escaneie com o app do seu banco",
    epcQr: "SEPA GiroCode (EPC)",
    payBySquareQr: "PAY by square",
  },
};
