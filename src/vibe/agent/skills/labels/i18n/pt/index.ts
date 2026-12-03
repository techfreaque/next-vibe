import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    category: {
      companion: "Companheiros",
      assistant: "Assistentes",
      coding: "Programação",
      creative: "Criativo",
      writing: "Escrita",
      analysis: "Análise",
      roleplay: "Roleplay",
      education: "Educação",
      controversial: "Polêmico",
      background: "Segundo plano",
      custom: "Personalizado",
    },
    source: {
      all: "Todas",
      builtIn: "Nativas",
      my: "Minhas",
      community: "Comunidade",
    },
    ownershipType: {
      system: "Skill nativa",
      user: "Criada por você",
      public: "Da comunidade",
    },
    voice: {
      male: "Voz masculina",
      female: "Voz feminina",
    },
    mode: {
      auto: "Automático",
      manual: "Manual",
    },
    selectionType: {
      skillBased: "Com base na skill",
      manual: "Modelo específico",
      filters: "Critérios de filtro",
    },
    intelligence: {
      quick: "Rápido",
      smart: "Inteligente e econômico",
      brilliant: "Brilhante",
    },
    price: {
      cheap: "Econômico",
      standard: "Padrão",
      premium: "Premium",
    },
    content: {
      mainstream: "Convencional",
      open: "Aberto",
      uncensored: "Sem censura",
    },
    skillType: {
      persona: "Persona",
      specialist: "Especialista",
      toolBundle: "Pacote de ferramentas",
    },
    skillStatus: {
      draft: "Rascunho",
      published: "Publicada",
      unlisted: "Não listada",
    },
    trustLevel: {
      community: "Comunidade",
      verified: "Verificada",
    },
    voteDirection: {
      up: "Voto positivo",
      down: "Voto negativo",
    },
  },
  modelSelection: {
    sort: {
      intelligence: "Inteligência",
      price: "Preço",
      content: "Conteúdo",
    },
    sortDirection: {
      asc: "Crescente",
      desc: "Decrescente",
    },
  },
};
