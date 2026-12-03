import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Perfil do criador",
  tags: {
    creator: "criador",
    profile: "perfil",
    public: "público",
  },
  get: {
    title: "Consultar perfil do criador",
    titleShort: "Perfil do criador",
    description:
      "Consulte o perfil público do criador, com bio, links de redes sociais e habilidades",
    form: {
      title: "Perfil do criador",
      description: "Perfil público de quem cria habilidades",
      creatorId: {
        label: "ID do criador",
        description: "ID ou slug do criador",
      },
    },
    response: {
      title: "Perfil do criador",
      description: "Dados públicos do perfil do criador",
      publicName: "Nome de exibição",
      avatarUrl: "Avatar",
      bio: "Bio",
      websiteUrl: "Site",
      twitterUrl: "X / Twitter",
      youtubeUrl: "YouTube",
      instagramUrl: "Instagram",
      tiktokUrl: "TikTok",
      githubUrl: "GitHub",
      facebookUrl: "Facebook",
      discordUrl: "Discord",
      tribeUrl: "Tribe",
      rumbleUrl: "Rumble",
      odyseeUrl: "Odysee",
      nostrUrl: "Nostr",
      gabUrl: "Gab",
      creatorAccentColor: "Cor de destaque",
      creatorHeaderImageUrl: "Imagem de capa",
      referralCode: "Código de indicação",
      appName: "Nome do app",
      leadMagnetActive: "Oferta para captar leads ativa",
      leadMagnetHeadline: "Título da oferta para captar leads",
      leadMagnetButtonText: "Botão da oferta para captar leads",
      skills: "Habilidades",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Solicitação inválida",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Sem autorização",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: {
        title: "Não encontrado",
        description: "Criador não encontrado",
        detail: "Não há perfil de criador para {{userId}}",
      },
      conflict: { title: "Conflito", description: "Conflito na solicitação" },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Alterações não salvas",
      },
      internal: {
        title: "Erro no servidor",
        description: "Erro interno",
        detail: "Não foi possível carregar o perfil do criador: {{error}}",
      },
      unknown: { title: "Erro desconhecido", description: "Erro desconhecido" },
    },
    success: {
      title: "Perfil do criador",
      description: "Perfil do criador carregado",
    },
  },
  widget: {
    notFound: {
      title: "Criador não encontrado",
      description: "Este perfil não existe ou foi removido.",
      back: "Voltar ao início",
    },
    skills: {
      title: "Habilidades",
    },
    referral: {
      label: "Código de indicação",
    },
    nav: {
      backArrow: "\u2190",
      copyright: "\u00a9",
    },
  },
  meta: {
    title: "{{publicName}} | Perfil",
    description:
      "{{publicName}} cria habilidades de IA no {{appName}}. Veja as criações públicas, compare modelos e converse pelo navegador.",
    notFound: "Criador não encontrado | {{appName}}",
  },
};
