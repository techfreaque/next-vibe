import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Sempre perguntar antes",
  description:
    "Escolha as ferramentas que a IA só usa depois que uma pessoa diz sim. Ninguém pode desligar isso por conta própria.",
  how: "A IA mostra o que quer fazer e espera alguém permitir ou recusar. Se ela trabalha em segundo plano, o pedido espera na conversa dela e a pessoa recebe uma notificação.",
  schedules:
    "Uma ferramenta que alguém agendou sem a IA roda na hora marcada e não pergunta.",
  add: {
    title: "Adicionar outra ferramenta",
    label: "Ferramenta",
    search: "Buscar ferramentas",
    placeholder: "Escolha uma ferramenta",
  },
  list: {
    title: "Quais ferramentas perguntam antes?",
    hint: "Ligada, a ferramenta espera um sim de todo mundo. Cada mudança vale na hora.",
    asks: "{{tool}} sempre pergunta antes",
    empty: "Ainda não há ferramentas na lista",
    everyone: "Todos",
    who: "Quem responde antes de {{tool}} rodar",
    gone: "Esta ferramenta não existe mais",
  },
  save: {
    title: "Salvar uma ferramenta que sempre pergunta",
    description:
      "Faça uma ferramenta perguntar antes, a todos ou a algumas funções, ou tire-a da lista.",
    tool: "Nome da ferramenta",
    asks: "Se ela sempre pergunta antes",
    roles: "A quem ela pergunta. Vazio significa todos.",
  },
  saved: "Salvo. Vale a partir do próximo uso de uma ferramenta.",
  refused:
    "Aqui {{tool}} só roda depois que uma pessoa diz sim, e neste lugar ninguém pode responder. Inicie a partir de uma conversa, onde o pedido aparece.",
  unread:
    "Não foi possível ler a lista de ferramentas que sempre perguntam, por isso {{tool}} não rodou. Tente de novo daqui a pouco.",
  errors: {
    unknownTool: "Não existe ferramenta chamada {{tool}}.",
    adminsOnly: "Só administradores podem mudar isso.",
    failed: "Não deu certo. Tente de novo.",
    invalid: "Escolha uma ferramenta da lista.",
  },
};
