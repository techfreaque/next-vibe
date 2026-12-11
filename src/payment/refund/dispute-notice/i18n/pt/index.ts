import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Aviso de pagamento contestado",
    description:
      "Enviado uma vez quando o banco do cartão contesta ou sinaliza um pagamento e o dinheiro volta: créditos removidos, plano encerrado",
    category: "Pagamentos",
    preview: {
      privateName: {
        label: "Nome",
        description: "Primeiro nome do cliente",
      },
      planEnded: {
        label: "Plano encerrado",
        description: "Se o e-mail diz que o plano foi encerrado",
      },
    },
  },

  email: {
    subject: "Seu pagamento ao {{appName}} voltou para o seu cartão",
    previewText:
      "O banco do seu cartão contestou um pagamento. O dinheiro voltou e os créditos desse pagamento foram removidos.",
    headline: "Seu pagamento voltou para o seu cartão",
    greeting: "Olá, {{privateName}},",
    returned:
      "O banco do seu cartão abriu uma contestação sobre um pagamento ao {{appName}}, então o dinheiro voltou para o seu cartão.",
    creditsRemoved: "Removemos da sua conta os créditos desse pagamento.",
    planEnded: "Seu plano também foi encerrado.",
    notYou:
      "Se não foi você quem fez esse pagamento, não precisa fazer mais nada.",
    wasYou:
      "Se foi você, pode escolher um plano de novo quando quiser, com a mesma conta.",
    cta: "Ver planos",
    help: "Dúvidas? É só responder este e-mail.",
    signoff: "Equipe {{appName}}",
  },
};
