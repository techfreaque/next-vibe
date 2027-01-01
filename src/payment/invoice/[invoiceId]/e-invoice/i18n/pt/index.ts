import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Fatura eletrônica",
  titleShort: "Fatura eletrônica",
  description:
    "Exporte uma fatura emitida ou nota de crédito no padrão Peppol BIS Billing 3.0 (UBL, EN 16931).",
  invoiceId: {
    label: "Fatura",
    description: "Fatura emitida ou nota de crédito que você quer exportar",
  },
  buyerReference: {
    label: "Referência do comprador",
    description:
      "Use a referência fornecida pelo comprador. Para órgãos públicos alemães, informe o Leitweg-ID.",
  },
  response: {
    invoiceNumber: "Número do documento",
    isCreditNote: "Nota de crédito",
    fileName: "Nome do arquivo",
    ready: "Pronta para envio",
    missingFields: "Dados pendentes",
    xml: "XML",
  },
  sandbox: {
    unavailable: "O teste do Peppol está disponível para faturas de empresas.",
    recipientUnavailable: "O destinatário de teste não foi encontrado.",
    rejected: "O ambiente de testes rejeitou o documento.",
    failed: "Não foi possível concluir o teste do Peppol.",
    run: "Executar teste do Peppol",
    description:
      "São usadas as mesmas verificações da exportação. A busca do destinatário e a entrega são simuladas neste ambiente. Para uma entrega com validade jurídica, é preciso usar um provedor Peppol.",
    received: "Recebido no ambiente de testes",
    validationFailed: "O documento falhou na validação de teste",
    receipt: "Comprovante de teste {{receiptId}}",
    recipient: "Destinatário de teste local {{recipient}}",
    sha256: "SHA-256 do XML recebido {{sha256}}",
  },
  widget: {
    suggested: {
      xrechnung:
        "Este cliente é uma entidade pública com Leitweg-ID: envie a XRechnung.",
      zugferd:
        "Cliente alemão: envie a fatura em PDF. A fatura eletrónica vai dentro (ZUGFeRD).",
      peppol:
        "Cliente no estrangeiro ou sem morada alemã: envie o ficheiro XML abaixo.",
    },
    xrechnungMore: "XRechnung para órgãos públicos alemães também exige",
    editCustomer: "Editar cliente",
    editCompany: "Editar empresa",
    groupInvoice: "Fatura",
    groupCustomer: "Cliente",
    groupCompany: "Sua empresa",
    frozenHint:
      "Uma fatura emitida não muda mais. Complete os dados para as próximas. Se o cliente precisar desta como fatura eletrônica, cancele-a e emita novamente.",
    missingFrozen: "Esta fatura foi emitida sem estes dados",
    peppol: "Baixar XML Peppol",
    slovak: "Baixar XML eFaktúra",
    xrechnung: "XML XRechnung",
    sendHint:
      "Envie o XML baixado pelo seu provedor de faturamento eletrônico.",
    back: "Voltar",
    submit: "Preparar fatura eletrônica",
    invoice: "Fatura {{number}}",
    creditNote: "Nota de crédito {{number}}",
    ready: "Pronta. Todos os dados obrigatórios da EN 16931 estão preenchidos.",
    missing: "Adicione estes dados antes de enviar o arquivo:",
    download: "Baixar XML",
    copy: "Copiar XML",
    copied: "XML copiado",
    copyFailed: "Não foi possível copiar o XML",
    preview: "Mostrar XML",
    disclaimer: "Fornecemos ferramentas, não consultoria tributária.",
  },
  fields: {
    bt10: "Referência do comprador",
    bt35: "Rua do vendedor",
    bt37: "Cidade do vendedor",
    bt38: "CEP do vendedor",
    bt42: "Telefone do vendedor",
    bt43: "E-mail do vendedor",
    bt50: "Rua do comprador",
    bt52: "Cidade do comprador",
    bt53: "CEP do comprador",
    bt1: "Número do documento",
    bt2: "Data de emissão",
    bt5: "Moeda",
    bt9: "Data de vencimento",
    bt27: "Nome da sua empresa",
    bt31: "Seu ID de IVA",
    bt34: "Seu endereço eletrônico (ID de IVA, ID fiscal ou registro da empresa)",
    bt40: "País da sua empresa",
    bt44: "Nome do cliente",
    bt48: "ID de IVA do cliente",
    bt49: "Endereço eletrônico do cliente (ID de IVA, ID fiscal ou registro da empresa)",
    bt55: "Endereço do cliente com país",
    bt153: "Uma descrição em cada linha",
    bg25: "Pelo menos uma linha",
  },
  errors: {
    validation: {
      title: "Solicitação inválida",
      description: "Confira a referência da fatura.",
    },
    network: {
      title: "Erro de conexão",
      description: "Não foi possível carregar a fatura eletrônica.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Entre na sua conta para exportar faturas eletrônicas.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você não tem acesso a este documento.",
    },
    notFound: {
      title: "Documento não encontrado",
      description: "Esta fatura não existe.",
    },
    server: {
      title: "Falha na exportação",
      description:
        "Não foi possível gerar a fatura eletrônica. Tente novamente.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Algo deu errado.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve suas alterações antes de continuar.",
    },
    conflict: {
      title: "Ainda não emitida",
      description: "Emita a fatura antes de exportá-la como fatura eletrônica.",
    },
  },
  success: {
    title: "Fatura eletrônica preparada",
    description: "O arquivo Peppol está pronto.",
  },
  tags: {
    payment: "pagamento",
    invoice: "fatura",
    eInvoice: "fatura-eletronica",
  },
};
