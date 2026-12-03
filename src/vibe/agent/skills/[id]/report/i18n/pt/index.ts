import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "skills",
  },
  post: {
    title: "Denunciar skill",
    titleShort: "Denunciar skill",
    description:
      "Denuncie uma skill da comunidade para moderação. Operação idempotente: uma denúncia por usuário por skill.",
    dynamicTitle: "Denunciar: {{name}}",
    reason: {
      label: "Motivo",
      description: "Por que você está denunciando esta skill?",
      placeholder: "Descreva o problema...",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Informe um motivo",
      },
      network: {
        title: "Erro de rede",
        description: "Falha ao conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre na sua conta para denunciar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você não pode denunciar esta skill",
      },
      notFound: {
        title: "Não encontrado",
        description: "Skill não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao enviar sua denúncia",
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
        title: "Já denunciada",
        description: "Você já denunciou esta skill",
      },
    },
    success: {
      title: "Denúncia enviada",
      description: "Obrigado por ajudar a manter a comunidade segura",
    },
    response: {
      reported: { content: "Denunciada" },
      reportCount: { content: "Total de denúncias" },
    },
    backButton: {
      label: "Voltar",
    },
    button: {
      submit: "Enviar denúncia",
      loading: "Enviando...",
    },
  },
};
