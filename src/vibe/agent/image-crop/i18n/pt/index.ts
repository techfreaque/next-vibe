import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagem",
    crop: "Recortar",
    ai: "IA",
  },
  post: {
    title: "Recortar imagem",
    titleShort: "Recortar imagem",
    dynamicTitle: "Recortar para {{ratio}}",
    description:
      "Recorta e redimensiona uma imagem sem IA. Grátis. Envie inputMediaUrl: a imageUrl exata de uma imagem criada aqui ou enviada por este usuário (links externos são recusados). Etapas opcionais, nesta ordem: 1) recortar uma área com x, y (canto superior esquerdo, padrão 0), cropWidth e cropHeight em pixels do original. 2) aspectRatio como L:A (ex.: 9:16) e/ou targetWidth/targetHeight (até 8192). fit decide como a nova forma é obtida: crop (padrão) corta as bordas por igual e mantém o centro, pad encaixa a imagem inteira e preenche o resto com background (#rrggbb, #rrggbbaa ou transparent), stretch estica largura e altura separadamente. Um lado alvo sozinho mantém a forma. format webp (padrão) ou png. Retorna imageUrl, width, height, sourceWidth e sourceHeight. Copie o caminho caractere por caractere de um imageUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    inputMediaUrl: {
      label: "Imagem",
      description:
        "Link de uma das suas imagens: criada ou enviada nos seus chats ou no estúdio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Esquerda (x)",
      description: "Pixels da borda esquerda até a área de recorte. Padrão 0.",
    },
    y: {
      label: "Topo (y)",
      description: "Pixels da borda superior até a área de recorte. Padrão 0.",
    },
    cropWidth: {
      label: "Largura do recorte",
      description: "Largura da área de recorte em pixels do original.",
    },
    cropHeight: {
      label: "Altura do recorte",
      description: "Altura da área de recorte em pixels do original.",
    },
    aspectRatio: {
      label: "Proporção",
      description: "Nova forma como largura:altura, por exemplo 9:16 ou 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Ajuste",
      description:
        "Como obter a nova forma: cortar bordas, adicionar faixas ou esticar.",
      options: {
        crop: "Cortar bordas (centro mantido)",
        pad: "Adicionar faixas",
        stretch: "Esticar",
      },
    },
    targetWidth: {
      label: "Largura final",
      description: "Largura exata em pixels. Sozinha, a altura segue a forma.",
    },
    targetHeight: {
      label: "Altura final",
      description: "Altura exata em pixels. Sozinha, a largura segue a forma.",
    },
    background: {
      label: "Cor das faixas",
      description:
        "Preenche as faixas com fit pad: #rrggbb, #rrggbbaa ou transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Formato do arquivo",
      description: "PNG mantém cada pixel. Arquivos WebP são bem menores.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Voltar",
    },
    submitButton: {
      label: "Recortar imagem",
      loadingText: "Recortando...",
    },
    response: {
      imageUrl: "Imagem recortada",
      width: "Largura em pixels",
      height: "Altura em pixels",
      sourceWidth: "Largura original",
      sourceHeight: "Altura original",
    },
    errors: {
      validation_failed: {
        title: "Confira os dados",
        description:
          "Adicione um link de imagem. Tamanhos são pixels inteiros e a proporção é como 9:16.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta para recortar imagens.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Imagem não encontrada",
        description: "A imagem não existe ou não é sua.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao recortar a imagem.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível recortar a imagem.",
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
        "Não foi possível abrir a imagem. Use a imageUrl exata de uma imagem criada ou enviada aqui.",
      imageNotStoredHere:
        "Não foi possível abrir a imagem: não há nenhum arquivo com esse ID neste chat. Suas imagens salvas aqui, da mais recente:\n{{files}}\nCopie um destes caminhos exatamente.",
      notAnImage:
        "Este arquivo não é uma imagem PNG, JPEG, WebP, GIF nem AVIF, ou tem mais de {{megapixels}} megapixels.",
      fileTooLarge: "A imagem tem mais de {{limit}} MB.",
      badRatio:
        "{{ratio}} não é uma proporção. Escreva como largura:altura, por exemplo 9:16.",
      boxIncomplete:
        "Um recorte precisa de cropWidth e cropHeight (x e y são 0 por padrão).",
      boxOutside:
        "O recorte passa da borda da imagem. A imagem tem {{width}} x {{height}} pixels: x + cropWidth e y + cropHeight precisam ficar dentro.",
      ratioConflict:
        "targetWidth e targetHeight dão outra forma que aspectRatio. Envie só um deles ou valores que batam.",
      tooLarge:
        "O resultado passaria de {{limit}} pixels em um lado. A imagem tem {{width}} x {{height}} pixels.",
      cropFailed: "Não foi possível recortar a imagem. Tente de novo.",
      storeFailed: "Não foi possível salvar a imagem recortada. Tente de novo.",
    },
    success: {
      title: "Imagem recortada",
      description: "Sua imagem recortada está pronta.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "de {{width}} x {{height}} px",
    free: "Grátis",
    download: "Baixar",
    open: "Abrir em tamanho real",
    cropping: "Recortando sua imagem...",
  },
};
