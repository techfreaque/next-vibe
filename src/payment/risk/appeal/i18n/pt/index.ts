import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Contestações de reembolsos por segurança",
  customer: {
    title: "Contestações de pagamentos",
    refundedTitle: "Devolvemos {{amount}} a você",
    voidedTitle: "Cancelamos um pagamento de {{amount}}",
    paidOn: "Pagamento com cartão de {{date}}",
    description:
      "Veja quais pagamentos com cartão reembolsamos ou cancelamos por segurança e acompanhe suas contestações.",
    appeal: "Pedir revisão com verificação de identidade",
    decidedOn: "Decisão registrada em {{date}}",
    reason:
      "Estornamos o valor porque não conseguimos confirmar que o titular do cartão fez o pagamento.",
    reasonVoided:
      "Cancelamos este pagamento antes de cobrar seu cartão porque não conseguimos confirmar que o titular fez a compra.",
    notStarted: "Pedido ainda não enviado",
    approved: "Você pode voltar a pagar com cartão.",
    denied: "Você ainda pode pagar com criptomoeda e usar o plano gratuito.",
  },
  submit: {
    title: "Contestar a decisão sobre um pagamento",
    description:
      "Informe os dados do cartão usado nesse pagamento. Envie um documento com o nome do titular e uma selfie segurando o documento e o código escrito à mão. No documento, você pode cobrir tudo, exceto seu nome e sua foto.",
    cardLast4: "Quatro últimos dígitos do cartão",
    issuerCountry: "País de emissão do cartão",
    countryHelp: "Use o código do país com duas letras, como BR ou PT.",
    documentType: "Tipo de documento",
    document: "Foto do seu documento",
    selfie: "Selfie com o documento e o código",
    privacy:
      "Uma pessoa analisa o pedido e compara as fotos. Guardamos as fotos no nosso banco de dados até a decisão e depois apagamos os arquivos. Nenhum fornecedor de IA recebe as fotos.",
    consent:
      "Concordo que uma pessoa compare meu rosto na selfie com a foto do documento para analisar este pedido.",
    message: "O que aconteceu?",
    send: "Enviar contestação",
    done: "Recebemos sua contestação.",
  },
  review: {
    title: "Contestações de reembolsos por segurança",
    description:
      "Analise as contestações de clientes sobre pagamentos reembolsados por segurança.",
    allStatuses: "Todos os status",
    clearFilters: "Limpar filtros",
    empty: "Nenhuma contestação corresponde a esses filtros.",
    customer: "ID da conta",
    identity: "Verificação de identidade para este estorno",
    openProof: "Ver comprovantes",
    proofInstructions:
      "Confira o nome do titular no documento, compare as fotos e verifique o código manuscrito antes de decidir.",
    cardMatched: "Os dígitos e o país de emissão coincidem.",
    cardUnverified: "Não foi possível verificar os dados do cartão informados.",
    noIdentity: "Sem verificação registrada",
    submittedAt: "Recebimento da contestação",
    decidedAt: "Data da decisão",
    reviewer: "ID de quem analisou",
    deletedReviewer: "Conta excluída",
    decide: "Decidir sobre a contestação",
    decideDescription: "Registre o resultado da análise e o motivo da decisão.",
    note: "Nota interna",
    noteHint:
      "Resuma as evidências que embasam a decisão. A nota fica restrita à equipe.",
    save: "Registrar decisão",
    saved: "Decisão registrada.",
  },
  fields: {
    transaction: "ID do pagamento",
    status: "Status",
    page: "Página",
    more: "Mais resultados",
    appealId: "ID da contestação",
    decision: "Decisão",
  },
  status: {
    pending: "Aguardando análise",
    approved: "Aceita",
    rejected: "Recusada",
  },
  decision: {
    approve: "Aceitar contestação",
    reject: "Recusar contestação",
  },
  paging: {
    previous: "Página anterior",
    next: "Próxima página",
  },
  errors: {
    webOnly: "Abra o pedido no aplicativo para continuar.",
    cardUnavailable:
      "Não conseguimos obter os dados do cartão usado nesse pagamento.",
    proofRequired:
      "Para aprovar o pedido, é preciso ter documento, selfie e dados do cartão que coincidam.",
    validation: "Confira os campos e tente de novo.",
    network: "A conexão caiu. Tente de novo.",
    unauthorized: "Entre na sua conta para continuar.",
    forbidden:
      "Você precisa de acesso de administrador para analisar contestações.",
    notFound: "Não encontramos esta contestação.",
    ineligible: "Este pagamento não permite contestar o reembolso.",
    selfReview: "Outro administrador precisa analisar sua contestação.",
    conflict: "Já existe uma decisão registrada para esta contestação.",
    server: "Não conseguimos concluir a solicitação. Tente de novo.",
    unsaved: "Você tem alterações que ainda não foram salvas.",
  },
};
