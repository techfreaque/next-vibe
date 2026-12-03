import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "habilidades",
  },
  enums: {
    skillStatus: {
      draft: "Rascunho",
      published: "Publicada",
      unlisted: "Fora da lista",
    },
  },
  patch: {
    title: "Publicar habilidade",
    titleShort: "Publicar habilidade",
    description:
      "Publique ou tire do ar uma habilidade personalizada. O status PUBLISHED deixa a habilidade visível na loja da comunidade.",
    dynamicTitle: "Publicar: {{name}}",
    status: {
      label: "Status",
      description:
        "Use PUBLISHED para exibir na loja, DRAFT para ocultar ou UNLISTED para permitir acesso apenas por link.",
    },
    changeNote: {
      label: "Nota da alteração",
      description: "Nota opcional sobre o que mudou nesta versão.",
      placeholder: "Ex.: instruções do prompt de sistema mais claras",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "Entre para publicar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Você só pode publicar suas próprias habilidades",
      },
      notFound: {
        title: "Não encontrado",
        description: "Habilidade não encontrada",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro ao publicar",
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
      title: "Habilidade publicada",
      description: "Sua habilidade já aparece na loja da comunidade",
    },
    response: {
      status: { content: "Status" },
      publishedAt: { content: "Data da publicação" },
    },
    backButton: {
      label: "Voltar",
    },
    button: {
      submit: "Salvar status",
      loading: "Salvando...",
    },
  },
};
