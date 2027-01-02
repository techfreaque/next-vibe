import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagem",
    concat: "Combinar",
    ai: "IA",
  },
  post: {
    title: "Combinar imagens",
    titleShort: "Combinar imagens",
    dynamicTitle: "Combinar {{count}} imagens",
    description:
      "Junte várias imagens em uma só: lado a lado, empilhadas ou em grade. Grátis.",
    aiDescription:
      "Combina de 2 a 12 imagens numa só, na ordem dada: lado a lado (layout horizontal, padrão), empilhadas (vertical) ou em linhas e colunas (grid, columns opcional). As imagens ficam com a altura (horizontal, grid) ou a largura (vertical) da menor; nada é cortado. Opcional: gap em pixels (0-400) e background como #rrggbb, #rrggbbaa ou transparent (padrão #000000). format webp (padrão), jpeg ou png. Envie imageUrls: os valores exatos de imageUrl de imagens criadas aqui ou enviadas por este usuário (ou um link https público; arquivos de outras pessoas são recusados). Sem IA, grátis. O resultado serve como um único inputMediaUrl para o generate_image. Retorna imageUrl, width, height e imageCount. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    imageUrls: {
      label: "Imagens em ordem",
      description:
        "Um link de imagem por linha, a primeira à esquerda ou no topo. Só as suas imagens: arquivos criados ou enviados nos seus chats ou no estúdio. Um link https público também serve.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Disposição",
      description:
        "Lado a lado, empilhadas ou em grade. Todas as imagens ficam com a mesma altura (empilhadas: a mesma largura).",
      options: {
        horizontal: "Lado a lado",
        vertical: "Empilhadas",
        grid: "Grade",
      },
    },
    columns: {
      label: "Colunas da grade",
      description:
        "Imagens por linha na grade. Vazio: o mais quadrado possível (4 imagens = 2 x 2).",
    },
    gap: {
      label: "Espaço (px)",
      description: "Espaço entre as imagens, de 0 a 400 pixels.",
    },
    background: {
      label: "Fundo",
      description:
        "Use #rgb, #rrggbb, #rrggbbaa ou transparent para os espaços e as células vazias.",
      placeholder: "#000000",
    },
    format: {
      label: "Formato do arquivo",
      description:
        "PNG mantém cada pixel. Arquivos WebP são bem menores. JPEG abre em qualquer lugar.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Combinar imagens",
      loadingText: "Combinando...",
    },
    response: {
      imageUrl: "Imagem combinada",
      width: "Largura em pixels",
      height: "Altura em pixels",
      imageCount: "Imagens combinadas",
    },
    errors: {
      validation_failed: {
        title: "Confira as imagens",
        description:
          "Informe de 2 a 12 links de imagem e uma disposição, espaço e fundo válidos.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para combinar imagens.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Imagem não encontrada",
        description: "Uma das imagens não existe ou não é sua.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao combinar as imagens.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível combinar as imagens.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo.",
      },
      imageUnavailable:
        "Não foi possível abrir a imagem {{position}}. Use a imageUrl exata de uma imagem criada ou enviada aqui.",
      notAnImage:
        "A imagem {{position}} não é PNG, JPEG, WebP, GIF nem AVIF, ou tem mais de {{megapixels}} megapixels.",
      fileTooLarge: "A imagem {{position}} tem mais de {{limit}} MB.",
      tooLarge:
        "Com esse espaço a imagem combinada fica grande demais. Use menos espaço ou menos imagens.",
      combineFailed: "Não foi possível combinar as imagens. Tente de novo.",
      storeFailed: "Não foi possível salvar a imagem combinada. Tente de novo.",
    },
    success: {
      title: "Imagens combinadas",
      description: "Suas imagens agora são um só arquivo.",
    },
  },
  widget: {
    images: "{{count}} imagens",
    size: "{{width}} x {{height}} px",
    free: "Grátis",
    download: "Baixar",
    open: "Abrir em tamanho real",
    combining: "Combinando suas imagens...",
  },
};
