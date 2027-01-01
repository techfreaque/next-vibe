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
    otherAsks: "{{app}}. A IA pergunta antes de executar.",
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
  refusedUnwatched:
    "{{tool}} precisa do sim de uma pessoa e ninguém está acompanhando esta execução, por isso não rodou. Use em uma conversa, onde o pedido aparece. Para uma tarefa agendada ou em segundo plano, uma pessoa pode permitir antes, incluindo a ferramenta entre as permitidas. Uma IA não pode dar essa permissão.",
  unread:
    "Não foi possível ler a lista de ferramentas que sempre perguntam, por isso {{tool}} não rodou. Tente de novo daqui a pouco.",
  errors: {
    unknownTool: "Não existe ferramenta chamada {{tool}}.",
    adminsOnly: "Só administradores podem mudar isso.",
    failed: "Não deu certo. Tente de novo.",
    invalid: "Escolha uma ferramenta da lista.",
  },
  tools: {
    messenger_send_POST: {
      name: "Enviar um e-mail ou mensagem",
      asks: "A IA pergunta antes de chegar ao destinatário.",
    },
    "support-ticket-admin-reply": {
      name: "Responder a um pedido de suporte",
      asks: "A IA pergunta antes de o cliente receber a resposta.",
    },
    "outreach-send-batch": {
      name: "Enviar e-mails a vários contatos",
      asks: "A IA pergunta antes de os e-mails saírem.",
    },
    "x-post": {
      name: "Publicar no X",
      asks: "A IA pergunta antes de alguém poder ler o post.",
    },
    "skill-publish": {
      name: "Publicar uma habilidade",
      asks: "A IA pergunta antes de outros poderem ver e usar.",
    },
    "invoice-refund": {
      name: "Reembolsar uma fatura",
      asks: "A IA pergunta antes de o dinheiro voltar.",
    },
    "payment-batch-approve": {
      name: "Aprovar pagamentos",
      asks: "A IA pergunta antes de aprovar uma lista de pagamentos.",
    },
    "user-delete": {
      name: "Excluir uma conta",
      asks: "A IA pergunta antes de a conta de uma pessoa sumir.",
    },
    "cortex-delete": {
      name: "Excluir arquivos",
      asks: "A IA pergunta antes de mandar algo para a lixeira.",
    },
    "cortex-exec": {
      name: "Executar comandos em um servidor",
      asks: "A IA pergunta antes de fazer algo em uma máquina conectada.",
    },
  },
};
