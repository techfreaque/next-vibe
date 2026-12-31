import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Imagem",
    upscale: "Ampliar",
    ai: "IA",
  },
  post: {
    title: "Ampliar imagem",
    titleShort: "Ampliar",
    dynamicTitle: "Ampliação {{scale}}x",
    dynamicTitleSize: "Ampliar para {{width}} x {{height}}",
    description:
      "Amplia uma imagem 2x ou 4x e deixa os detalhes mais nítidos sem mudar o conteúdo, ou para um tamanho exato. Envie inputMediaUrl (uma imageUrl do generate_image, uma URL HTTP(S) absoluta de imagem ou um caminho de storage ou de upload do Cortex) e scale (2 ou 4, padrão 2). Para um tamanho exato envie targetWidth e/ou targetHeight (até 8192): usa-se o menor fator que chega lá e depois o resultado é redimensionado com exatidão (o centro fica, se a proporção mudar as bordas são cortadas por igual; um lado só mantém a forma). Um alvo que não é maior que a imagem é só redimensionamento: grátis. format webp (padrão), jpeg ou png. A etapa com IA precisa de pelo menos 256x256 pixels. Retorna imageUrl, width, height, appliedScale e creditCost. Copie os caminhos de arquivo caractere por caractere de um imageUrl, videoUrl, audioUrl ou fileUrl que foi mostrado; nunca digite nem reconstrua um ID de arquivo.",
    form: {
      title: "Ampliar imagem",
      description: "Escolha uma imagem e um fator",
    },
    inputMediaUrl: {
      label: "URL da imagem",
      description:
        "A imagem que você quer ampliar: um link para um arquivo PNG, JPEG ou WebP, ou uma das suas imagens geradas.",
      placeholder: "https://",
      previewFailed:
        "Não foi possível carregar a pré-visualização. Cole um link direto para um arquivo de imagem (PNG, JPEG ou WebP), não uma página da web nem um link de compartilhamento.",
    },
    scale: {
      label: "Fator de ampliação",
      description:
        "2x dobra a largura e a altura. 4x quadruplica; imagens muito grandes param em cerca de 16 megapixels.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Largura exata",
      description: "Largura final em pixels. Deixe vazio para usar o fator.",
    },
    targetHeight: {
      label: "Altura exata",
      description: "Altura final em pixels. Um lado só mantém a forma.",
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
      label: "Ampliar imagem",
      loadingText: "Ampliando...",
    },
    response: {
      imageUrl: "Imagem ampliada",
      creditCost: "Créditos usados",
      width: "Largura em pixels",
      height: "Altura em pixels",
      appliedScale: "Fator usado",
    },
    errors: {
      validation_failed: {
        title: "Confira os dados",
        description: "Adicione a URL de uma imagem e escolha 2x ou 4x.",
      },
      network_error: {
        title: "Erro de rede",
        description: "Não foi possível acessar o serviço de ampliação.",
      },
      unauthorized: {
        title: "Faça login",
        description: "Entre na sua conta para ampliar imagens.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Você não tem permissão para usar esta ferramenta.",
      },
      not_found: {
        title: "Imagem não encontrada",
        description: "A imagem não foi encontrada.",
      },
      server_error: {
        title: "Erro no servidor",
        description: "Algo deu errado ao ampliar a imagem.",
      },
      unknown_error: {
        title: "Erro desconhecido",
        description: "Não foi possível ampliar a imagem.",
      },
      unsaved_changes: {
        title: "Alterações não salvas",
        description: "Salve suas alterações primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Outra solicitação alterou isto ao mesmo tempo.",
      },
      providerUnavailable:
        "A ampliação não está disponível neste servidor agora.",
      imageUnavailable:
        "A imagem não está disponível. Ela foi apagada ou pertence a um chat que você não pode abrir. Use uma imagem deste chat ou envie de novo.",
      imageUnreachable:
        "Não foi possível baixar a imagem de {{host}} (status {{status}}). Use um link direto para o arquivo da imagem.",
      notAnImage: "Este arquivo não é uma imagem PNG, JPEG ou WebP.",
      tooSmall:
        "A imagem tem {{width}}x{{height}} pixels. Para ampliar, ela precisa de pelo menos 256x256.",
      tooLarge: "O arquivo da imagem passa de {{limit}} MB.",
      upscaleFailed: "Não foi possível ampliar a imagem: {{error}}",
      contentRejected: "O provedor recusou esta imagem.",
      noImage: "O provedor não retornou nenhuma imagem. Nada foi cobrado.",
      resizeFailed:
        "Não foi possível redimensionar a imagem. Nada foi cobrado.",
    },
    success: {
      title: "Imagem ampliada",
      description: "Sua imagem maior e mais nítida está pronta.",
    },
  },
  widget: {
    perImage: "{{amount}} créditos / imagem",
    size: "{{width}} x {{height}} px",
    download: "Baixar",
    creating: "Ampliando sua imagem...",
    open: "Abrir no tamanho original",
  },
};
