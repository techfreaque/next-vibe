import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    credits: "créditos",
    freeTier: "uso grátis",
  },
  get: {
    title: "Aviso de uso grátis",
    titleShort: "Aviso de uso grátis",
    description:
      "Seu uso grátis agora: a fase desta hora, seu nível, o limite diário dele e o próximo passo que traz mais créditos.",
    stage: "Fase desta hora",
    nextSlotAt: "Próxima janela de uma hora",
    tier: "Seu nível grátis",
    prompt: "Próximo passo",
    promptReason: "Por que agora",
    freeAllowance: "Créditos grátis por mês",
    freeLeft: "Créditos grátis restantes",
    dailyLimit: "Limite diário no horário de pico",
    nextDailyLimit: "Limite diário com o próximo passo",
    notifyAvailable: "E-mail quando a capacidade voltar",
    success: {
      title: "Status do uso grátis carregado",
      description: "Seu status de uso grátis está atualizado.",
    },
  },
  post: {
    title: "Evento do aviso de uso grátis",
    titleShort: "Evento do aviso",
    description:
      "Registra que um aviso de uso grátis foi exibido, usado ou fechado, ou agenda um e-mail para quando a próxima janela de uma hora abrir.",
    metric: {
      label: "Evento",
      description: "exibido, clicado, fechado ou aviso",
    },
    stage: {
      label: "Fase",
      description: "A fase horária em que o aviso apareceu",
    },
    prompt: {
      label: "Aviso",
      description: "signup, newsletter, plan ou slotFull",
    },
    clientEventId: "ID do evento",
    recorded: "Registrado",
    notifyAt: "O e-mail sai às",
    success: {
      title: "Registrado",
      description: "O evento foi registrado.",
    },
  },
  errors: {
    notifyUnavailable:
      "Alertas por e-mail precisam de uma conta com um endereço que consigamos entregar.",
    validation: {
      title: "Solicitação inválida",
      description: "Confira os valores de evento, fase e aviso.",
    },
    network: {
      title: "Erro de rede",
      description: "A conexão caiu. Tente de novo.",
    },
    unauthorized: {
      title: "Você não entrou",
      description: "Entre na sua conta para usar isto.",
    },
    forbidden: {
      title: "Não permitido",
      description: "Sua conta não pode usar isto.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Nada encontrado para esta solicitação.",
    },
    server: {
      title: "Erro no servidor",
      description:
        "Não foi possível carregar nem salvar seu status de uso grátis. Tente de novo em instantes.",
    },
  },
  prompt: {
    dismiss: "Fechar",
    used: "Você já usou {{used}} dos seus {{allowance}} créditos grátis este mês.",
    busy: "Horário de pico no uso grátis.",
    signup: {
      title: "Cadastre-se grátis: +{{bonus}} créditos por mês e chats salvos",
      benefit:
        "Com uma conta, você ganha {{bonus}} créditos a mais todo mês e acessa seus chats em qualquer dispositivo.",
      limited:
        "Horário de pico: visitantes podem usar {{limit}} créditos grátis por dia. Com uma conta grátis, são {{next}}.",
      cta: "Cadastre-se grátis",
    },
    newsletter: {
      title: "Confirme a newsletter: +{{bonus}} créditos por mês",
      benefit: "A newsletter coloca {{bonus}} créditos na sua conta todo mês.",
      limited:
        "Horário de pico: contas podem usar {{limit}} créditos grátis por dia. Com a newsletter, são {{next}}.",
      consent:
        "Inscreve {{email}}. Um clique no e-mail confirma, um clique cancela.",
      cta: "Ganhe +{{bonus}} créditos",
      claiming: "Inscrevendo...",
      pending: "Quase lá: clique no link que enviamos para {{email}}.",
    },
    plan: {
      title: "Starter: {{credits}} créditos por mês por {{price}}",
      benefit: "Créditos pagos nunca esperam pelos limites do uso grátis.",
      limited:
        "Horário de pico: o uso grátis vai até {{limit}} créditos por dia. Os créditos pagos, não.",
      cta: "Quero o Starter",
    },
  },
  widget: {
    stage: {
      normal: "Normal",
      prompt: "Movimentado",
      limited: "Limites diários ativos",
      slotFull: "Esta hora está cheia",
      exhausted: "Cota de hoje esgotada",
    },
    tier: {
      guest: "Visitante",
      account: "Conta",
      accountNewsletter: "Conta + newsletter",
    },
    nextSlot: "Próxima janela {{time}}",
    none: "Nada a acrescentar agora.",
  },
};
