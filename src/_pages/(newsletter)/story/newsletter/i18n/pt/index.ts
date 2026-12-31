import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailPlaceholder: "Digite seu e-mail",
  page: {
    eyebrow: "A newsletter do {{appName}}",
    title: "Um e-mail por mês. Só o que mudou.",
    description:
      "Um e-mail por mês do {{appName}}: novos modelos de IA sem censura e mainstream, novidades da plataforma e prompts que funcionam. Zero spam.",
    subtitle: "Modelos novos, recursos novos, prompts que funcionam.",
    heroDescription:
      "Modelos novos no dia em que chegam, recursos que valem a pena, configurações que dão resultado. Uma vez por mês. Cancele com um clique.",
    invalidEmail: {
      title: "E-mail inválido",
      description: "Esse endereço parece errado. Confira e tente de novo.",
    },
    emailProvided: {
      title: "Gerencie sua inscrição",
      description:
        "Mude as configurações da newsletter ou cancele quando quiser.",
    },
    unsubscribeText: "Quer sair?",
    unsubscribeLink: "Cancele aqui",
    privacyNote: "Sem spam. Seu endereço nunca é compartilhado.",
    cta: {
      title: "Receba a próxima edição.",
      description: "Um e-mail por mês. Zero enrolação.",
      subscribeButton: "Inscrever-se",
    },
    benefits: {
      title: "O que chega na sua caixa de entrada",
      subtitle: "Quatro coisas. Nada além disso.",
      benefit1: {
        title: "Modelos novos em primeira mão",
        description:
          "Cada modelo que adicionamos: no que é bom, quanto custa, quando escolher.",
      },
      benefit2: {
        title: "Recursos que saíram",
        description: "O que mudou, por que importa, como usar hoje.",
      },
      benefit3: {
        title: "Prompts que funcionam",
        description:
          "Configurações e skills reais que dão resultado: copie, ajuste, use.",
      },
      benefit4: {
        title: "Ofertas só para inscritos",
        description: "Descontos e acesso antecipado antes de todo mundo.",
      },
    },
    frequency: {
      title: "Mensal. Só isso.",
      description:
        "Um e-mail por mês. Cancele quando quiser: um clique, sem perguntas.",
    },
  },
  subscription: {
    unsubscribe: {
      title: "Cancelar inscrição",
      confirmButton: "Confirmar cancelamento",
      success: "Sua inscrição foi cancelada",
      error: "Não foi possível cancelar a inscrição",
    },
  },
  unsubscribe: {
    page: {
      title: "Cancelar inscrição na newsletter",
      description: "Que pena ver você partir",
      subtitle: "Gerencie sua inscrição na newsletter",
      emailProvided: {
        title: "Confirmar cancelamento",
        description:
          "Tem certeza de que quer cancelar a inscrição na newsletter?",
      },
      unsubscribeButton: "Cancelar inscrição",
      subscribeText: "Mudou de ideia?",
      subscribeLink: "Inscrever-se de novo",
      info: {
        title: "O que acontece agora",
        description: "O que você precisa saber sobre o cancelamento:",
        immediate: {
          title: "Efeito imediato",
          description: "Você para de receber a newsletter na hora.",
        },
        resubscribe: {
          title: "Fácil voltar",
          description: "Você pode se inscrever de novo se mudar de ideia.",
        },
      },
      alternatives: {
        title: "Antes de ir",
        description: "Considere estas alternativas:",
        subscribe: "Ajustar a frequência dos e-mails",
        contact: "Mandar seu feedback",
      },
    },
  },
};
