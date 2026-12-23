import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mails de capacidade grátis",
  action: "Enviar e-mails pendentes",
  description:
    "Envia e-mail aos visitantes logados que pediram aviso quando abrir a próxima janela de uma hora com créditos grátis.",
  sent: "E-mails enviados",
  skipped: "Ignorados",
  mail: {
    subject: "Você pode voltar a conversar de graça no {{appName}}",
    preview: "Seus chats estão do jeito que você deixou.",
    greeting: "Oi, {{name}},",
    body: "O uso gratuito do {{appName}} está disponível de novo. Você pode continuar seu chat de onde parou.",
    button: "Continuar conversando de graça",
    plan: "Prefere decidir quando conversar, em vez de esperar a próxima abertura gratuita? Com uma assinatura de {{planPrice}} por mês, você recebe {{planCredits}} créditos e conversa sem depender das esperas do uso gratuito. Os créditos continuam sendo gastos; quantos, depende do modelo.",
    planLink: "Ver assinaturas",
    footer: "Você recebe este e-mail uma única vez, porque pediu no chat.",
  },
  success: {
    title: "E-mails enviados",
    description: "Todos os avisos pendentes foram enviados.",
  },
  errors: {
    failed: {
      title: "Falha no envio",
      description: "Veja a causa nos logs do servidor.",
    },
  },
};
