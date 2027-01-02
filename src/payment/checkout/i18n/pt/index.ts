import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  guardianConsent:
    "Se você tem menos de 18 anos, precisa do consentimento de um dos pais ou do responsável legal para fazer compras e contratar assinaturas.",
  // Main checkout titles and descriptions
  title: "Iniciar pagamento da assinatura",
  titleShort: "Pagamento",
  description: "Cria uma sessão de pagamento no Stripe para uma assinatura",
  category: "Assinatura",

  // Tags
  tags: {
    subscription: "assinatura",
    checkout: "pagamento",
    stripe: "stripe",
  },

  // Form configuration
  form: {
    title: "Configuração do pagamento",
    description: "Define os parâmetros da sessão de pagamento",
    fields: {
      planId: {
        label: "Plano de assinatura",
        description: "Selecione o plano de assinatura",
        placeholder: "Escolha um plano",
      },
      billingInterval: {
        label: "Frequência de cobrança",
        description: "Selecione a frequência de cobrança",
        placeholder: "Escolha a frequência de cobrança",
      },
      payOnce: {
        label: "Pagar uma vez por 30 dias",
        description:
          "UPI, só na Índia. Um pagamento cobre 30 dias de um plano mensal e nunca renova.",
      },
      prefillPaymentEmail: {
        label: "Preencher meu e-mail na página de pagamento",
        description:
          "Só para cripto e cartão via NOWPayments. Enviamos seu e-mail confirmado para a ChangeNOW, que opera essa página de pagamento, para você não precisar digitá-lo. Desligado, o campo fica vazio.",
      },
      provider: {
        label: "Provedor de pagamento",
        description: "Escolha como você quer pagar",
        placeholder: "Selecione o provedor de pagamento",
      },
      metadata: {
        label: "Metadados",
        description: "Metadados adicionais da sessão de pagamento",
        placeholder: "Informe os metadados em JSON",
      },
    },
  },

  // Response fields
  response: {
    success: "Sessão de pagamento criada",
    sessionId: "ID da sessão do Stripe",
    checkoutUrl: "URL de pagamento",
    message: "Mensagem de status",
  },

  // Error types
  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros da solicitação inválidos",
    },
    network: {
      title: "Erro de rede",
      description: "Falha na conexão de rede",
    },
    unauthorized: {
      title: "Não autorizado",
      description: "Autenticação obrigatória",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Acesso negado",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    serverError: {
      title: "Erro no servidor",
      description: "Ocorreu um erro interno no servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Houve um conflito de dados",
    },
  },

  // Success types
  success: {
    title: "Sucesso",
    description: "Sessão de pagamento criada",
  },

  // POST endpoint specific translations
  post: {
    title: "Criar sessão de pagamento",
    description: "Cria uma sessão de pagamento para uma assinatura",
    form: {
      title: "Configuração da sessão de pagamento",
      description: "Define os parâmetros da sessão de pagamento",
    },
    response: {
      title: "Resposta do pagamento",
      description: "Dados retornados pela sessão de pagamento",
    },
    errors: {
      planUnknown:
        "Não conseguimos ler seu plano atual, por isso não abrimos nenhum pagamento. Nada foi cobrado. Tente de novo em instantes.",
      alreadySubscribed: {
        detail: "Você já tem uma assinatura ativa (usuário {{userId}})",
        title: "Assinatura já ativa",
        description: "Você já tem uma assinatura ativa",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de pagamento inválidos",
        reason: {
          yearlyNotAvailable:
            "A cobrança anual só está disponível no plano {{plan}}. Escolha a cobrança mensal.",
        },
      },
      network: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Autenticação obrigatória",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        detail: "Nenhuma conta encontrada para o usuário {{userId}}",
        title: "Não encontrado",
        description: "Sessão de pagamento não encontrada",
      },
      server: {
        detail: "Não foi possível iniciar o pagamento: {{error}}",
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Sessão de pagamento criada",
    },
  },

  // General error message
  error: "Ocorreu um erro durante o pagamento",
  errorDetail: "Falha no pagamento: {{error}}",

  // Subscription plan labels
  plans: {
    starter: {
      title: "Starter",
    },
    plus: {
      title: "Plus",
    },
    pro: {
      title: "Pro",
    },
    ultra: {
      title: "Ultra",
    },
  },

  enums: {
    paymentProvider: {
      stripe: "Stripe",
      nowpayments: "NowPayments",
      whop: "Whop",
    },
  },

  // Billing interval labels
  billing: {
    monthly: "Mensal",
    yearly: "Anual",
  },
  partialCrypto: {
    shortfall: "Faltam {{shortfall}} {{currency}}.",
    proportional: "Foram adicionados {{credits}} de {{fullCredits}} créditos.",
    scheduled:
      "{{credits}} de {{fullCredits}} créditos serão adicionados no início do período pago.",
    active:
      "Seu plano foi ativado pelo período de cobrança normal. A próxima renovação será pelo preço integral.",
    remainderHelp: "Falar com o suporte para pagar o valor restante",
    credited: "Adicionamos {{credits}} créditos ao seu saldo.",
    title: "Pagamento em criptomoeda incompleto",
    checkTitle: "Confira seu pagamento em criptomoeda",
    reference: "Referência da NOWPayments {{paymentId}}.",
    amounts: "Recebemos {{received}} de {{expected}} {{currency}}.",
    body: "Esses pagamentos ainda não adicionaram créditos. Fale com o suporte antes de enviar mais fundos.",
    checkBody:
      "A atualização pode levar alguns instantes. Atualize esta página para conferir o status ou fale com o suporte antes de enviar mais fundos.",
    support: "Falar com o suporte",
    sendExact:
      "Ao pagar com criptomoeda, verifique se a NOWPayments recebe o valor integral mostrado no checkout. Se a carteira ou corretora descontar uma taxa de saque, some essa taxa ao valor que você enviar.",
  },
  availability: {
    purchaseDeclined:
      "O pagamento com cartão não está disponível para esta compra. Para obter ajuda, entre em contato com o suporte pela sua conta.",
    purchaseDeclinedCrypto:
      "O pagamento com cartão não está disponível para esta compra. Se a opção aparecer na hora de pagar, use criptomoedas. Você também pode entrar em contato com o suporte pela sua conta.",
    purchaseDeclinedForNow:
      "No momento não é possível pagar com cartão. Nada foi cobrado. Tente de novo com o cartão em {{minutes}} minutos.",
    upiLabel: "UPI",
    upiDescription:
      "Pague uma vez por {{days}} dias. Não renova sozinho. Você paga em rúpias, pela cotação da Whop.",
    upiUnavailable:
      "O UPI só funciona na Índia e em planos mensais. Escolha outra forma de pagamento.",
    cardRenewsDescription:
      "Visa, Mastercard e outros. Renova todo mês até você cancelar.",
    whopCardLabel: "Cartão",
    whopCardDescription:
      "Visa, Mastercard e outros. Pagamento seguro pelo Whop.",
    cardPaused:
      "O pagamento com cartão está pausado. Você pode pagar com criptomoedas agora.",
    cardPausedError:
      "O pagamento com cartão está pausado. Para concluir, escolha criptomoedas.",
    cardBlocked:
      "Os pagamentos com cartão estão desativados nesta conta para proteger contra fraudes com cartões roubados. Você ainda pode pagar com criptomoedas.",
    cardBlockedNoCrypto:
      "Os pagamentos com cartão estão desativados nesta conta para proteger contra fraudes com cartões roubados.",
    cardBlockedAppeal: "Contestar esta decisão",
    prefillEmail:
      "Preencher meu e-mail na página de pagamento (enviado à ChangeNOW)",
    continueToPayment: "Ir para o pagamento",
    nowpaymentsCardLabel: "Cartão ou criptomoedas (NOWPayments)",
    nowpaymentsCardDescription:
      "Visa, Mastercard, Apple Pay, Google Pay ou criptomoedas como Bitcoin e Ethereum",
    cryptoAmountBelowMinimum:
      "O valor está abaixo do mínimo para pagar com criptomoedas. Adicione um pacote ou escolha um plano de valor maior.",
    providerFailedError:
      "O pagamento com cartão está indisponível agora. Tente de novo em um minuto ou pague com criptomoedas.",
    cryptoFailedError:
      "O pagamento com criptomoedas está indisponível agora. Tente de novo em um minuto.",
  },
  processing: {
    bankAlreadyPending:
      "Já existe um débito bancário pendente para esta compra. Aguarde a conclusão do pagamento antes de tentar novamente.",
    failed:
      "O pagamento não foi concluído. Você pode tentar outra forma de pagar.",
    title: "Pagamento em processamento",
    bank: "O débito bancário costuma levar de 2 a 5 dias úteis. Alguns bancos levam mais tempo.",
    delayed:
      "A operadora ainda está processando o pagamento. Isso pode levar alguns dias úteis.",
    plan: "Seu plano é ativado automaticamente assim que o pagamento é confirmado.",
    credits:
      "Os créditos entram na sua conta automaticamente assim que o pagamento é confirmado.",
    switchCard: "Pagar com cartão agora",
    switchHelp:
      "Se os dois pagamentos forem concluídos, vamos devolver um deles.",
    switchError:
      "Não foi possível abrir o pagamento com cartão. Tente novamente ou aguarde a confirmação do seu pagamento.",
  },
  retry: {
    pendingItem: "{{item}}: ainda não foi pago",
    failedItem: "{{item}}: o pagamento não foi aprovado",
    failedTitle: "Seu pagamento não foi aprovado",
    pendingTitle: "Falta concluir o pagamento",
    nothingCharged: "Nenhum valor foi cobrado.",
    confirmingTitle: "Confirmando seu pagamento",
    confirmingBody: "Leva só alguns segundos.",
    confirmingSlow:
      "Ainda estamos confirmando. Você recebe um e-mail assim que terminar.",
    idCheck: "Pedir verificação de identidade",
    pendingBody: "Continue de onde parou ou escolha outra forma de pagamento.",
    reason: {
      funds: "Seu banco informou que o cartão não tem saldo suficiente.",
      bankDeclined: "Seu banco recusou o pagamento.",
      notAllowed:
        "Seu cartão bloqueou esse tipo de compra. Confira no app do banco se ele permite compras online ou internacionais.",
      security:
        "Seu banco bloqueou a compra por segurança. Aprove pelo app do banco ou use outro cartão.",
      cardDetails:
        "Não foi possível validar os dados do cartão. Confira o número, a validade e o CVC.",
      other: "O pagamento foi recusado.",
      verificationFailed:
        "A verificação do pagamento no seu banco não foi concluída.",
      verificationExpired:
        "O prazo para verificar o pagamento no seu banco terminou.",
      reviewVoided: "Nossa verificação de segurança barrou este pagamento.",
    },
    resumeCheckout: "Voltar ao pagamento",
    resumeCheckoutHint:
      "Sua escolha será mantida. Veja as formas disponíveis na página de pagamento.",
    retryCard: "Tentar de novo com cartão",
    retryCardHint: "Você pode usar outro cartão na mesma página.",
    payCrypto: "Pagar com criptomoedas",
    payCryptoHint:
      "Bitcoin, USDT, Ethereum e mais de 100 moedas. Sem passar pelo banco.",
    packMethods:
      "O cartão continua falhando? A mesma página de pagamento também aceita Apple Pay, Google Pay e, em alguns países, débito direto SEPA.",
    planMethods:
      "Como os planos se renovam a cada período, você precisa pagar com cartão ou criptomoedas.",
    seePlans: "Ver planos",
    seePacks: "Comprar créditos",
    dismiss: "Agora não",
    opening: "Abrindo a página de pagamento",
  },
};
