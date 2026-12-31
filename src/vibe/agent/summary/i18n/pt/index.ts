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
  title: "Visão geral da IA",
  description: "Veja o que depende de você, quem usa a IA e quanto ela custa.",
  models: "Modelos no catálogo",
  providers: "Provedores de modelos",
  skills: "Habilidades publicadas pela comunidade",
  conversations: "Novas conversas",
  reported: "Habilidades denunciadas",
  clear: "Nenhuma habilidade denunciada.",
  unavailable: "Status da moderação indisponível.",
  failed: "Não foi possível carregar a atividade de IA.",
  moderation: "Moderação",
  reportedTotal: "Habilidades denunciadas: {{count}}",
  reviewSkills: "Analisar habilidades denunciadas",
  reviewChats: "Abrir moderação de conversas",
  conversationActivity: "Atividade das conversas",
  needsYou: "O que fazer",
  nothingToDo: "Tudo funciona. Não há nada a fazer.",
  noProvider: "Nenhum provedor de IA conectado",
  noProviderHint: "Conecte um para que as pessoas possam começar.",
  openProviders: "Abrir provedores",
  providerHint: {
    key: "Digite uma chave nova.",
    balance: "Recarregue o saldo.",
    account: "Confira lá o saldo e os limites da sua conta.",
  },
  failedAnswers: "Respostas com falha",
  failedAccount:
    "Respostas interrompidas porque um provedor recusou sua conta: {{count}}",
  failedError: "Respostas que terminaram com erro: {{count}}",
  failedErrorHint:
    "O registro de erros mostra o motivo. Se continuar, ofereça outro modelo.",
  otherModels: "Outros modelos",
  openErrorLog: "Abrir registro de erros",
  failedRefused: "Pedidos recusados pelas regras de um provedor: {{count}}",
  failedRefusedHint: "Ofereça outro modelo para eles.",
  openModels: "Abrir modelos",
};
