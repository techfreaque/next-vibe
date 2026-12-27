import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Encurtar conversa",
  description: "Escolha o que fazer antes de resumir as mensagens anteriores.",
  fields: {
    threadId: "ID da conversa",
    id: "ID do aviso",
    save: "Salvar o andamento antes de encurtar",
    sent: "Opção enviada",
  },
  notice: {
    title: "Esta conversa está prestes a ser encurtada",
    body: "As mensagens anteriores serão substituídas por um resumo. Você pode salvar o andamento no Cortex primeiro.",
    threshold: "Limite para encurtar: {{tokens}} tokens",
    change: "Alterar limite",
    save: "Salvar o andamento primeiro",
    shorten: "Encurtar agora",
    saveFailed:
      "Não foi possível salvar o andamento no Cortex. A conversa continua intacta.",
    chooseFailed: "Não foi possível enviar sua escolha. Tente novamente.",
  },
  tags: {
    chat: "Conversa",
  },
};
