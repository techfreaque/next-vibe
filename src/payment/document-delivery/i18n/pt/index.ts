import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "pagamento",
    pdf: "pdf",
    email: "e-mail",
  },
  pdf: {
    invoiceTitle: "PDF da fatura",
    invoiceDescription:
      "Baixe a fatura em PDF/A-3 com identidade visual, campos legais, QR code de pagamento e XML ZUGFeRD incorporado.",
    estimateTitle: "PDF do orçamento",
    estimateDescription: "Baixe o orçamento em PDF com identidade visual.",
    success: "PDF gerado",
    downloadAction: "Baixar PDF",
    zugferdBadge: "ZUGFeRD / Factur-X EN 16931 incorporado",
    qrBadgeEpc: "QR SEPA EPC / GiroCode incluído",
    qrBadgePayBySquare: "QR PAY by square incluído",
    filename: "Nome do arquivo",
    documentNumber: "Número do documento",
    paymentUrl: "Link de pagamento online",
    qrSection: "QR code de pagamento",
    back: "Voltar",
  },
  deliver: {
    notSent: "E-mail não enviado",
    retryAction: "Enviar novamente",
    checkOriginal:
      "Não conseguimos confirmar que o servidor aceitou este e-mail. Verifica o primeiro envio antes de enviar outra cópia.",
    retryUnavailable: "Não podes voltar a enviar este e-mail neste momento.",
    logTitle: "Histórico de envio por e-mail",
    logDescription:
      "Consulte e-mails de faturas enviados e reenvie o PDF anexo pelo serviço de e-mail da plataforma.",
    logSuccess: "Histórico de envios carregado",
    sendTitle: "Enviar fatura por e-mail",
    sendCreditTitle: "Enviar nota de crédito por e-mail",
    sendCreditDescription:
      "O cliente recebe a nota de crédito em PDF como anexo.",
    sendCreditSuccess: "Nota de crédito enviada",
    sendDescription: "O cliente recebe a fatura em PDF como anexo.",
    sendEInvoice:
      "O cliente recebe uma fatura eletrônica (ZUGFeRD): um PDF que o programa dele também lê.",
    sendSuccess: "E-mail enviado com o PDF em anexo",
    recipientEmail: "E-mail do destinatário",
    recipientName: "Nome do destinatário",
    customMessage: "Mensagem pessoal (opcional)",
    isResend: "Reenviar",
    sendAction: "Enviar e-mail com PDF",
    resendAction: "Reenviar PDF",
    emptyLog: "Nenhum e-mail enviado ainda",
    emptyLogHint: "Envie o PDF acima para registrar a entrega aqui.",
    sentAt: "Enviado em",
    sender: "De",
    status: "Status",
    attachment: "Anexo",
    statusSent: "Enviado",
    statusFailed: "Falhou",
    resendBadge: "Reenviado",
    subjectInvoice: "Fatura {{number}} de {{company}}",
    subjectCreditNote: "Nota de crédito {{number}} de {{company}}",
    subjectEstimate: "Orçamento {{number}} de {{company}}",
    bodyIntro: "Segue em anexo o PDF de {{document}}.",
    bodyPayOnline: "Pagar online:",
    bodyViewLink: "Ver documento:",
    theaBlocked:
      "E-mails do ERP devem usar a conta hi@ da plataforma, nunca thea@.",
    mailerUnavailable:
      "O serviço de e-mail da plataforma não está configurado. Verifique a conta SMTP padrão.",
    providerIssued:
      "A Stripe já emitiu a fatura deste pagamento ({{number}}). Este registo serve apenas para a contabilidade e não é enviado.",
    recipientNotCustomer:
      "{{email}} não é um contato deste cliente. Os documentos só são enviados para os e-mails cadastrados no cliente.",
    dailyLimitReached:
      "Limite diário atingido: sua empresa já enviou {{limit}} e-mails de documentos hoje. O envio volta a funcionar após a meia-noite UTC.",
  },
  fields: {
    invoiceId: "Fatura",
    estimateId: "Orçamento",
    documentType: "Tipo de documento",
    pdfBase64: "Dados do PDF",
    contentType: "Tipo de conteúdo",
    hasZugferd: "ZUGFeRD incorporado",
    eInvoice: "Enviada como fatura eletrônica",
    qrKind: "Formato do QR",
    qrSvg: "Prévia do QR",
    deliveries: "Envios",
    deliveryId: "Envio",
    messageId: "ID da mensagem",
  },
  errors: {
    validation: {
      title: "Confira os dados informados",
      description:
        "Informe um documento válido e um endereço de e-mail de destinatário válido.",
    },
    network: {
      title: "Erro de conexão",
      description: "Verifique sua conexão e tente novamente.",
    },
    unauthorized: {
      title: "Login necessário",
      description:
        "Entre na sua conta para acessar os PDFs e o envio por e-mail.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Seu perfil na empresa não permite esta ação.",
    },
    notFound: {
      title: "Documento não encontrado",
      description:
        "A fatura, nota de crédito ou orçamento solicitado não existe.",
    },
    server: {
      title: "Falha no envio do documento",
      description:
        "Não foi possível gerar o PDF ou enviar o e-mail. Tente novamente.",
    },
    unknown: {
      title: "Erro inesperado",
      description: "Tente novamente.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Suas alterações ainda estão neste formulário.",
    },
    conflict: {
      title: "Documento ainda não pronto",
      description: "Emita o documento antes de enviá-lo por e-mail.",
    },
  },
};
