import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "E-mails de capacidade grátis",
  action: "Enviar e-mails pendentes",
  description:
    "Envia e-mail aos visitantes logados que pediram aviso quando abrir a próxima janela de uma hora com créditos grátis.",
  sent: "E-mails enviados",
  skipped: "Ignorados",
  mail: {
    subject: "Os créditos grátis do {{appName}} voltaram",
    preview: "A próxima hora de capacidade grátis acabou de abrir.",
    greeting: "Oi, {{name}},",
    body: "A próxima hora de capacidade grátis no {{appName}} acabou de abrir. Seus chats estão do jeito que você deixou.",
    button: "Voltar ao chat",
    plan: "Cansou de esperar? Um plano ignora todos os limites grátis: {{planPrice}} por mês por {{planCredits}} créditos.",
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
