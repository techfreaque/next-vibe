import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  tags: {
    remoteConnection: "Conexão remota",
  },
  providers: {
    memories: "Memórias",
    documents: "Documentos",
    skills: "Habilidades",
    favorites: "Favoritos",
    threads: "Conversas",
  },
  providerDescriptions: {
    memories: "Sincronize suas memórias de IA entre instâncias",
    documents: "Sincronize sua biblioteca de documentos",
    skills: "Sincronize habilidades e prompts personalizados",
    favorites: "Sincronize suas configurações favoritas salvas",
    threads: "Sincronize suas conversas e mensagens",
  },
  get: {
    title: "Provedores de sincronização",
    titleShort: "Provedores de sincronização",
    description:
      "Liste os provedores de sincronização cadastrados para configurar a conexão",
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Solicitação inválida",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você precisa ser administrador",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhum provedor cadastrado",
      },
      server: {
        title: "Erro no servidor",
        description: "Não foi possível carregar os provedores",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas",
      },
      conflict: { title: "Conflito", description: "Ocorreu um conflito" },
    },
    success: {
      title: "Provedores carregados",
      description: "A lista de provedores de sincronização está disponível",
    },
  },
};
