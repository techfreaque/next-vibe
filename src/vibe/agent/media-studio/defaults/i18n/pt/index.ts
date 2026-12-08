import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    studio: "Media Studio",
    defaults: "Padrões",
  },

  get: {
    title: "Padrões do Studio",
    titleShort: "Padrões do Studio",
    description:
      "O modelo e o formato com que o Studio de imagem e vídeo começa. Também valem quando uma chamada a generate_image ou generate_video omite um campo. Um valor passado na chamada sempre vence.",
    response: {
      image: "Imagem",
      video: "Vídeo",
      model: "Modelo",
      aspectRatio: "Proporção",
      size: "Tamanho",
      quality: "Qualidade",
      duration: "Duração em segundos",
      resolution: "Resolução",
    },
    success: {
      title: "Padrões carregados",
      description: "Seus padrões salvos do Studio.",
    },
  },

  post: {
    title: "Salvar padrões do Studio",
    titleShort: "Salvar padrões",
    description:
      "Salva o modelo e o formato com que uma ferramenta do Studio começa. Envie o conjunto completo dessa ferramenta: um campo omitido fica sem padrão. O que o modelo escolhido não suporta é ignorado, nunca forçado.",
    fields: {
      kind: {
        label: "Ferramenta",
        description: "image ou video.",
        image: "Imagem",
        video: "Vídeo",
      },
      model: {
        label: "Modelo",
        description:
          "ID do modelo no catálogo de imagem ou vídeo, por ex. qwen-edit. Vazio = a escolha habitual.",
      },
      aspectRatio: {
        label: "Proporção",
        description:
          'Proporção padrão, por ex. 9:16. "auto" = nenhuma proporção é enviada e o modelo decide (modelos de edição mantêm a forma da imagem original).',
        auto: "Não definido (o modelo decide)",
        r1x1: "1:1",
        r16x9: "16:9",
        r9x16: "9:16",
        r4x3: "4:3",
        r3x4: "3:4",
        r3x2: "3:2",
        r2x3: "2:3",
        r21x9: "21:9",
        r9x21: "9:21 (vídeo)",
      },
      size: {
        label: "Tamanho",
        description: "Só imagem. Para modelos com tamanhos fixos.",
        square: "Quadrado 1024",
        landscape: "Horizontal 1792",
        portrait: "Vertical 1792",
      },
      quality: {
        label: "Qualidade",
        description: "Só imagem. Para modelos com ajuste de qualidade.",
        standard: "Padrão",
        hd: "HD",
      },
      duration: {
        label: "Duração em segundos",
        description: "Só vídeo, por ex. 5 ou 10.",
      },
      resolution: {
        label: "Resolução",
        description: "Só vídeo, por ex. 720p ou 1080p.",
      },
    },
    submit: "Salvar padrões",
    success: {
      title: "Padrões salvos",
      description: "O Studio começa com eles a partir de agora.",
    },
    errors: {
      wrongKind: "{{field}} não se aplica aos padrões de {{kind}}.",
      unknownModel: "{{model}} não é um modelo de {{kind}}.",
      ratio: "{{ratio}} não está disponível para imagens.",
    },
  },

  widget: {
    empty: "Nenhum padrão salvo. O Studio começa com a escolha habitual.",
    notSet: "Não definido",
    usual: "Escolha habitual",
    secondsValue: "{{seconds}} s",
    openStudio: "Abrir o Studio de {{kind}}",
    loading: "Carregando padrões…",
  },

  errors: {
    validation: {
      title: "Padrões inválidos",
      description: "Confira ferramenta, modelo e formato e tente de novo.",
    },
    unauthorized: {
      title: "Sem login",
      description: "Entre na sua conta para salvar padrões do Studio.",
    },
    forbidden: {
      title: "Sem acesso",
      description: "Você só pode alterar seus próprios padrões.",
    },
    notFound: {
      title: "Nada salvo",
      description: "Ainda não há padrões do Studio salvos.",
    },
    server: {
      title: "Não foi possível salvar",
      description: "Seus padrões não puderam ser salvos. Tente de novo.",
    },
    network: {
      title: "Sem conexão",
      description: "Confira sua conexão e tente de novo.",
    },
    unknown: {
      title: "Algo deu errado",
      description: "Tente de novo.",
    },
    conflict: {
      title: "Alterado em outra aba",
      description:
        "Seus padrões mudaram em outra aba. Recarregue e tente de novo.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Salve ou descarte suas alterações primeiro.",
    },
  },
};
