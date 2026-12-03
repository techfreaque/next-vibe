import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Ferramentas de IA",
  tags: {
    skills: "Habilidades",
  },
  enums: {
    platform: {
      characterAi: "Character.AI",
      talkie: "Talkie",
      characterCard: "Ficha de personagem",
    },
    visibility: {
      private: "Privado",
      unlisted: "Não listado",
      public: "Público",
    },
  },
  post: {
    title: "Importar personagem por link",
    titleShort: "Importar por link",
    description:
      "Importe um personagem por um link público de Character.AI (character.ai, c.ai) ou Talkie (talkie-ai.com). A ferramenta copia nome, avatar, saudação, descrição, definição e tags para um novo personagem seu, dá crédito ao criador original e inclui o link da fonte. Se você importar o mesmo link de novo, vai receber a cópia que já tem.",
    dynamicTitle: "Importação: {{url}}",
    intro:
      "Cole o link público de um personagem. A gente copia os dados visíveis na página e dá crédito ao criador original.",
    supported: "Funciona com Character.AI e Talkie.",
    url: {
      label: "Link do personagem",
      description: "Link público da página do personagem",
      placeholder: "https://character.ai/character/...",
      validation: {
        invalid: "Cole um link completo que comece com https://",
      },
    },
    visibility: {
      label: "Visibilidade",
      description:
        "Privado: só você vê. Não listado: fica fora da lista pública. Público: aparece na lista para todo mundo.",
    },
    response: {
      id: { content: "ID do personagem" },
      name: { content: "Nome" },
      platform: { content: "Origem" },
      creatorName: { content: "Criador original" },
      sourceUrl: { content: "Link da fonte" },
      avatarUrl: { content: "Avatar" },
      alreadyImported: { content: "Já importado" },
      importedFields: { content: "Dados importados" },
    },
    fields: {
      name: "nome",
      avatar: "avatar",
      greeting: "saudação",
      description: "descrição",
      definition: "definição",
      tags: "tags",
    },
    result: {
      imported: "{{name}} está pronto para conversar.",
      alreadyImported: "Você já importou {{name}}. Abrindo sua cópia.",
      credit: "Criado por {{creator}} em {{platform}}",
      creditUnknown: "Importado de {{platform}}",
      cardCredit: "Ficha de {{creator}}",
      cardCreditUnknown: "Importado de uma ficha de personagem",
      fieldsList: "Campos importados: {{fields}}",
      openSkill: "Abrir personagem",
      importAnother: "Importar outro",
    },
    errors: {
      validation: {
        title: "Link inválido",
        description: "Cole o link público completo do personagem.",
      },
      network: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Entre para continuar",
        description: "Entre para importar personagens.",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Sua conta não pode importar personagens.",
      },
      notFound: {
        title: "Personagem não encontrado",
        description:
          "A página não mostra dados públicos do personagem. Talvez ele seja privado, tenha sido excluído ou exija que você entre na conta.",
      },
      server: {
        title: "Falha na importação",
        description: "Tivemos um problema na importação. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações não salvas.",
      },
      conflict: {
        title: "Já importado",
        description: "Você já importou este personagem.",
      },
      unsupported:
        "Link incompatível. Cole um link de personagem do Character.AI (character.ai, c.ai) ou do Talkie (talkie-ai.com).",
      blocked:
        "{{platform}} bloqueou a solicitação. Tente de novo em alguns minutos ou crie o personagem manualmente.",
      noPublicData:
        "{{platform}} não mostra dados públicos para este personagem. Talvez ele seja privado, tenha sido excluído ou exija que você entre na conta.",
      rateLimited:
        "Muitas importações. Aguarde {{seconds}} segundos e tente de novo.",
      notConfigured:
        "As páginas de {{platform}} precisam do serviço de leitura de páginas, que ainda não está configurado neste servidor.",
    },
    success: {
      title: "Personagem importado",
      description: "Sua cópia já está pronta para conversar.",
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Importar",
      loadingText: "Importando...",
    },
  },
};
