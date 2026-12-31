import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  plansPage: {
    other: "Outras formas de pagamento",
    benefits:
      "Ganhe mais créditos todo mês, compre pacotes sem prazo de validade e use a API. O mesmo saldo vale para conversar, inclusive com modelos sem censura, e para usar os recursos de imagem, vídeo e voz disponíveis.",
    renews: "Renova em {{date}} por {{price}}.",
    renewsOn: "Renova em {{date}}.",
    ends: "Termina em {{date}}. Nada mais será cobrado.",
    chatBack: "Voltar à sua conversa",
    chatUnsent: "O que você escreveu ainda está lá. É só enviar.",
  },
  buyHeading: "Planos e pacotes de créditos",
  subscription: {
    title: "Créditos e assinatura",
    description: "Gerencie seus créditos e sua assinatura mensal",
    billingInterval: "Período de cobrança",
    currentPeriodStart: "Início do período atual",
    nextBillingDate: "Próxima cobrança",
    endsOn: "Assinatura termina em",
    canceledOn: "Cancelada em",
    endedOn: "Terminou em",
    cancellation: {
      title: "Cancelamento agendado",
      description:
        "Sua assinatura termina em {{date}}. Até lá, você mantém o acesso.",
    },
    canceled: {
      title: "Assinatura cancelada",
    },
    manage: {
      stripe: {
        button: "Gerenciar assinatura",
      },
      nowpayments: {
        button: "Ver detalhes da assinatura",
        info: "Sua assinatura é gerenciada por e-mail. Confira na sua caixa de entrada os links de pagamento e os detalhes enviados pela NOWPayments.",
      },
      portal: {
        error: "Não deu para abrir o portal de cobrança. Tente de novo.",
      },
    },
    overview: {
      howItWorks: {
        title: "Como os créditos funcionam",
        description:
          "Um saldo de créditos para todos os modelos. Comece com créditos grátis ou escolha um plano pago.",
        expiring: {
          title: "Planos mensais",
          description:
            "Planos de {{minPrice}} a {{maxPrice}} por mês, até {{maxCredits}} créditos. Todos os {{modelCount}} modelos.",
        },
        permanent: {
          title: "Pacotes de créditos",
          description:
            "Só quem tem uma assinatura ativa pode comprar pacotes. Cada pacote custa {{packPrice}} e adiciona {{packCredits}} créditos que não expiram.",
        },
        free: {
          title: "Créditos grátis",
          description:
            "Sem conta, você pode usar até {{guest}} créditos gratuitos por mês. Até {{signedIn}} créditos gratuitos por mês com uma conta verificada, ou até {{max}} com o bônus da newsletter. Os créditos gratuitos não dão acesso a chaves de API nem à compra de pacotes.",
        },
      },
      plans: {
        title: "Planos de assinatura",
        chooseLink: "Comparar e escolher plano",
        perMonth: "{{price}} / mês",
        creditsPerMonth: "{{credits}} créditos / mês",
        perYear: "Cobrança anual: {{price}} por ano",
      },
      costs: {
        title: "Quanto custa cada coisa",
        features: {
          title: "Recursos",
          braveSearchLabel: "Busca Brave (por busca)",
          mojeekSearchLabel: "Busca Mojeek (por busca)",
          yepSearchLabel: "Busca Yep (por busca)",
          kagiSearchLabel: "Busca Kagi (por busca)",
          fetchUrlLabel: "Site como texto (por leitura)",
        },
      },
    },
    tabs: {
      overview: "Visão geral",
      buy: "Comprar créditos",
      history: "Histórico",
      plans: "Planos",
    },
    purchaseSuccess: {
      planHeadline: "Seu plano está ativo",
      packHeadline: "Seus créditos chegaram",
      plan: "Plano",
      credits: "Créditos",
      creditsMonthly: "{{credits}} créditos todo mês",
      creditsAdded: "Já no seu saldo",
      creditsPending: "Chegam em poucos segundos",
      renewsOn: "Renova em",
      activeUntil: "Ativo até",
      balance: "Seu saldo",
      reminder: "Avisamos por e-mail {{days}} dias antes de cada renovação.",
      startChatting: "Começar a conversar",
      manage: "Gerenciar assinatura",
    },
    payment: {
      success: {
        title: "Pagamento aprovado",
        subscription:
          "Sua assinatura foi ativada! Seus créditos ficam disponíveis em instantes.",
        credits:
          "Compra do pacote de créditos concluída! Seus créditos ficam disponíveis em instantes.",
      },
    },
  },
  meta: {
    category: "Preços",
    imageAlt: "Preços do {{appName}}: créditos para todos os modelos de IA",
    keywords:
      "preço chat de IA, preço IA sem censura, IA paga por mensagem, créditos de IA, {{appName}}",
    overview: {
      title: "Assinatura e preços de IA sem censura | {{appName}}",
      heading: "Assinatura e preços de IA sem censura",
      description:
        "Até {{freeCredits}} créditos grátis por mês, sem cartão. Planos a partir de {{subPrice}} ({{subCredits}} a {{maxCredits}} créditos) para {{modelCount}} modelos de IA sem censura e populares.",
    },
    buyCredits: {
      title: "Planos e pacotes de créditos | {{appName}}",
      description:
        "Planos a partir de {{subPrice}} com {{subCredits}} créditos por mês. Para comprar pacotes de créditos, é preciso ter uma assinatura ativa.",
    },
    prices: {
      title: "Preços dos modelos de IA | {{appName}}",
      description:
        "Quanto custa em créditos cada um dos {{modelCount}} modelos de IA: chat, imagens, vídeo, música e voz. {{subCredits}} créditos por mês a partir de {{subPrice}}.",
    },
    history: {
      title: "Histórico de créditos | {{appName}}",
      description:
        "Cada crédito que entra e sai: compras, créditos mensais, ganhos por indicação e quanto custou cada chat. Tudo em um só lugar, em ordem.",
    },
  },
};
