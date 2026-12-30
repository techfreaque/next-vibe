import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Aviso de cobrança",
    description:
      "E-mails de pagamento que nós mesmos enviamos: recibo com fatura, reembolso com nota de crédito, renovação recusada, cancelamento, plano encerrado",
    category: "Pagamentos",
    preview: {
      kind: {
        planChangeScheduled: "Mudança de plano agendada",
        planChangeReminder: "Sua mudança de plano está próxima",
        partialCryptoCredit: "Pagamento em criptomoeda creditado",
        label: "Tipo",
        description: "De qual evento de pagamento o e-mail trata",
        receipt: "Recibo",
        refund: "Reembolso",
        delayedPaymentFailed: "Pagamento pendente não concluído",
        paymentFailed: "Pagamento da renovação recusado",
        cancelScheduled: "Plano cancelado, ativo até o fim do período",
        planEndsSoon: "Plano pago uma vez termina em breve",
        renewalReminder: "Lembrete de renovação",
        planEnded: "Plano encerrado",
      },
      privateName: {
        label: "Nome",
        description: "Primeiro nome do cliente",
      },
      itemName: {
        label: "Plano ou pacote",
        description: "O que o cliente pagou",
      },
      amount: {
        label: "Valor",
        description: "Valor formatado (recibo e reembolso)",
      },
      date: {
        label: "Data",
        description:
          "Dia do pagamento, dia do reembolso, fim do prazo de tolerância ou fim do acesso",
      },
      processorName: {
        label: "Processadora de pagamentos",
        description: "Nome na fatura do cartão",
      },
      documentUrl: {
        label: "Link do documento",
        description: "Link para a fatura ou nota de crédito",
      },
      accountUrl: {
        label: "Link da conta",
        description: "Link para a página de assinatura do cliente",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Mudança de assinatura planejada",
      subject: "Mudança de plano agendada",
      headline: "Mudança de plano agendada",
      previewText:
        "Seu plano muda para {{itemName}} em {{date}}. Você vai pagar {{amount}} nesse dia.",
      body: "Seu plano muda para {{itemName}} em {{date}}. Você vai pagar {{amount}} nesse dia.",
      next: "Hoje não há cobrança. Você mantém seu plano e seus créditos atuais até a mudança. Você pode cancelar a mudança na página da sua assinatura antes que ela entre em vigor.",
      cta: "Gerenciar assinatura",
    },
    planChangeReminder: {
      subject: "Sua mudança de plano está próxima",
      headline: "Sua mudança de plano está próxima",
      previewText:
        "Seu plano muda para {{itemName}} em {{date}}. Você vai pagar {{amount}} nesse dia.",
      body: "Seu plano muda para {{itemName}} em {{date}}. Você vai pagar {{amount}} nesse dia.",
      next: "Você pode cancelar a mudança na página da sua assinatura antes que ela entre em vigor.",
      cta: "Gerenciar assinatura",
    },
    partialCryptoCredit: {
      reference: "Referência da NOWPayments {{itemName}}.",
      details:
        "Recebemos {{received}} de {{expected}} {{currency}}. Faltam {{shortfall}} {{currency}}. Aplicamos {{amount}} de {{fullCredits}} créditos a esta compra.",
      active:
        "Seu plano foi ativado pelo período de cobrança normal. A próxima renovação será pelo preço integral.",
      remainderHelp: "Falar com o suporte para pagar o valor restante",
      subject: "Seu pagamento em criptomoeda foi convertido em créditos",
      previewText: "Adicionamos {{amount}} créditos ao seu saldo.",
      headline: "Pagamento em criptomoeda creditado",
      body: "Recebemos menos do que o valor indicado no checkout. Pedimos desculpas pelo transtorno. Adicionamos {{amount}} créditos pelo valor recebido.",
      next: "A compra original continua incompleta. Você pode usar os créditos do seu saldo. Referência da NOWPayments {{itemName}}.",
      cta: "Ver seus créditos",
    },
    greeting: "Olá, {{privateName}},",
    greetingNoName: "Olá,",
    processor:
      "Nossos pagamentos com cartão são processados pela {{processorName}}, por isso a cobrança aparece como {{processorName}} na sua fatura do cartão.",
    help: "Dúvidas? É só responder este e-mail.",
    signoff: "Equipe {{appName}}",
    receipt: {
      subject: "Seu recibo da {{appName}}",
      previewText: "Recebemos {{amount}} por {{itemName}}.",
      headline: "Pagamento recebido",
      body: "Em {{date}} recebemos {{amount}} por {{itemName}}. Obrigado!",
      next: "Sua fatura está pronta. Seu plano e seus créditos estão na sua conta.",
      documentCta: "Ver fatura",
      cta: "Abrir minha conta",
    },
    refund: {
      subject: "Seu reembolso da {{appName}}",
      previewText: "Reembolsamos {{amount}} por {{itemName}}.",
      headline: "Reembolso feito",
      body: "Em {{date}} reembolsamos {{amount}} por {{itemName}}.",
      next: "O dinheiro volta para o cartão usado no pagamento. Seu banco pode levar de 5 a 10 dias úteis para mostrar.",
      documentCta: "Ver nota de crédito",
      cta: "Abrir minha conta",
    },
    delayedPaymentFailed: {
      subject: "Seu pagamento do {{appName}} não foi concluído",
      previewText:
        "O pagamento não foi concluído. Você pode tentar outra forma de pagar.",
      headline: "Seu pagamento não foi concluído",
      body: "O pagamento que estava em processamento não foi concluído.",
      next: "Acesse sua conta para conferir o plano ou os créditos e escolher outra forma de pagamento.",
      cta: "Acessar minha conta",
    },
    paymentFailed: {
      subject: "A renovação da {{appName}} não foi paga",
      previewText: "Atualize seu cartão para manter o {{itemName}}.",
      headline: "O pagamento da renovação não passou",
      body: "Não conseguimos cobrar o {{itemName}} no seu cartão. Seu plano continua ativo até {{date}}.",
      next: "Atualize a forma de pagamento na sua conta até essa data para manter o plano e os créditos mensais.",
      cta: "Atualizar forma de pagamento",
    },
    planCreditExpiry:
      "Os créditos do plano expiram no fim do período para o qual foram concedidos. Nos planos anuais, os créditos de cada mês expiram no fim daquele mês do plano. Os créditos do plano que você não usar não passam para o próximo período. Os créditos permanentes, incluindo os de pacotes comprados à parte, ficam na sua conta e nunca expiram.",
    cancelScheduled: {
      subject: "Seu plano da {{appName}} não será renovado",
      previewText: "{{itemName}} continua ativo até {{date}}.",
      headline: "Seu plano foi cancelado",
      body: "O {{itemName}} não será renovado e nada mais será cobrado. Seu plano continua ativo até {{date}}.",
      next: "Você pode escolher um plano de novo quando quiser, com a mesma conta.",
      cta: "Abrir minha conta",
    },
    renewalReminder: {
      subject: "Seu plano {{appName}} renova em {{date}}",
      previewText:
        "{{itemName}} renova em {{date}}. Para continuar, você não precisa fazer nada.",
      headline: "Seu plano renova em breve",
      body: "{{itemName}} renova em {{date}}. Nesse dia cobramos seu cartão de novo e seus créditos mensais são recarregados.",
      bodyWithAmount:
        "{{itemName}} renova em {{date}}. Nesse dia cobramos {{amount}} no seu cartão e seus créditos mensais são recarregados.",
      next: "Vai continuar? Não precisa fazer nada. Para interromper a renovação, abra sua página de assinatura antes de {{date}}.",
      cta: "Abrir minha assinatura",
    },
    planEndsSoon: {
      subject: "Seu plano {{appName}} termina em {{date}}",
      previewText:
        "{{itemName}} fica ativo até {{date}}. Continue com um único pagamento.",
      headline: "Seu plano termina em breve",
      body: "{{itemName}} fica ativo até {{date}}. Você pagou uma única vez, então nada será cobrado automaticamente.",
      next: "Quer continuar? Pague agora os próximos 30 dias. Eles começam quando os atuais acabarem. Se não quiser, é só deixar terminar.",
      cta: "Continuar com o plano",
    },
    planEnded: {
      subject: "Seu plano da {{appName}} foi encerrado",
      previewText: "{{itemName}} foi encerrado.",
      headline: "Seu plano foi encerrado",
      body: "O {{itemName}} foi encerrado em {{date}} e não será mais cobrado.",
      next: "Você pode escolher um plano de novo quando quiser, com a mesma conta.",
      cta: "Ver planos",
    },
  },
};
