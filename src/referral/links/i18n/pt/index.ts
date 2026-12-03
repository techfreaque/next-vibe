import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indicações",
  tags: {
    referral: "Indicações",
    links: "Links",
  },
  get: {
    title: "Meus links rastreados",
    titleShort: "Links rastreados",
    description:
      "Tenha um link de indicação para cada divulgação e acompanhe as visitas, os cadastros e os ganhos de cada um.",
    response: {
      links: "Links",
    },
    widget: {
      title: "Links rastreados",
      subtitle:
        "Use um link por divulgação e veja qual vídeo, post ou newsletter rende dinheiro.",
      create: "Novo link",
      refresh: "Atualizar",
      loading: "Carregando seus links...",
      copy: "Copiar",
      copied: "Copiado",
      visits: "Visitas",
      signups: "Cadastros",
      paid: "Clientes pagantes",
      earned: "Ganhos",
      pending: "{{amount}} pendentes",
      code: "Código {{code}}",
      landsOn: "Destino {{path}}",
      empty: {
        title: "Você ainda não tem links rastreados",
        hint: "Crie um link para cada vídeo, post ou edição da newsletter. Você acompanha as visitas, os cadastros e os pagamentos de cada link.",
        cta: "Criar meu primeiro link",
      },
      cli: {
        header: "{{count}} links rastreados",
        funnel:
          "{{visits}} visitas, {{signups}} cadastros, {{paid}} pagantes, {{earned}} em ganhos ({{pending}} pendentes)",
      },
    },
  },
  post: {
    title: "Criar link rastreado",
    titleShort: "Novo link",
    description:
      "Crie um link para cada divulgação. O código de indicação e os parâmetros UTM permitem acompanhar as visitas, os cadastros e os pagamentos de cada link.",
    submit: "Criar link",
    fields: {
      name: {
        label: "Nome",
        description: "Dê um nome à divulgação. Só você vai ver esse nome.",
        placeholder: "Análise no YouTube, novembro",
      },
      source: {
        label: "Onde você vai publicar",
        description:
          "Plataforma ou site. Por exemplo, youtube, newsletter ou x",
        placeholder: "youtube",
      },
      campaign: {
        label: "Campanha",
        description:
          "Agrupe links de um mesmo vídeo ou edição, por exemplo. Opcional.",
        placeholder: "uncensored-ai-review",
      },
      medium: {
        label: "Meio de divulgação",
        description: "Tipo de divulgação. O padrão é referral.",
        placeholder: "video",
      },
      destinationPath: {
        label: "Página de destino",
        description: "Caminho da página deste site que os visitantes vão abrir",
        placeholder: "/",
      },
      code: {
        label: "Código de indicação",
        description:
          "Use um dos seus códigos. Se deixar em branco, usaremos o primeiro código ativo.",
        placeholder: "MYCODE",
      },
    },
    response: {
      id: "ID do link",
      url: "Link",
      code: "Código de indicação",
    },
    widget: {
      back: "Voltar",
      hint: "Crie um link por divulgação para saber de onde vêm os clientes pagantes.",
      presets: "Onde você vai compartilhar?",
      created: "Seu link está pronto",
      copy: "Copiar",
      copied: "Copiado",
    },
  },
  errors: {
    validation: {
      title: "Dados inválidos",
      description: "Confira os campos destacados.",
    },
    unauthorized: {
      title: "Sessão não iniciada",
      description: "Entre para gerenciar seus links.",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você não pode gerenciar estes links.",
    },
    notFound: {
      title: "Não encontrado",
      description: "Esse link não existe.",
    },
    conflict: {
      title: "Conflito",
      description: "Os dados mudaram. Recarregue a página e tente de novo.",
    },
    server: {
      title: "Erro no servidor",
      description: "Não foi possível concluir a solicitação.",
    },
    network: {
      title: "Erro de rede",
      description: "A solicitação não chegou ao servidor",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu uma falha inesperada.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações antes de continuar.",
    },
    noCode:
      "Crie seu código de indicação primeiro. Os links rastreados usam esse código.",
    notYourCode:
      "O código {{code}} não está entre seus códigos de indicação ativos.",
    invalidDestination:
      "O caminho de destino deve começar com / e apontar para uma página deste site.",
  },
  success: {
    title: "Concluído",
    description: "Link pronto",
  },
};
