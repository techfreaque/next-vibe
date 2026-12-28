import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Os parâmetros da solicitação são inválidos",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para acessar as habilidades personalizadas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não tem permissão para acessar este recurso",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar as habilidades",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: {
        title: "Conflito",
        description: "A solicitação entra em conflito com o estado atual",
      },
    },
  },
  title: "Atividade de IA",
  description:
    "Consulte o catálogo de modelos e as conversas iniciadas nos últimos sete dias.",
  models: "Modelos no catálogo",
  providers: "Provedores de modelos",
  skills: "Habilidades publicadas pela comunidade",
  conversations: "Novas conversas",
  reported: "Habilidades denunciadas",
  attention: "Aguardando revisão",
  clear: "Nenhuma habilidade denunciada.",
  unavailable: "Status da moderação indisponível.",
  recent: "Atividade recente",
  loading: "Carregando atividade de IA…",
  failed: "Não foi possível carregar a atividade de IA.",
  moderation: "Moderação",
  reportedTotal: "Habilidades denunciadas: {{count}}",
  reviewSkills: "Analisar habilidades denunciadas",
  reviewChats: "Abrir moderação de conversas",
  conversationActivity: "Atividade das conversas",
  conversationPeriod:
    "De {{from}} a {{to}}, em comparação com o período anterior (UTC)",
  catalog: "Catálogo atual",
  retry: "Tentar novamente",
};
