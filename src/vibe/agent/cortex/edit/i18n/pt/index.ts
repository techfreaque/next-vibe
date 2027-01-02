import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar arquivo",
    titleShort: "Editar arquivo",
    description:
      "Altera parte de um arquivo existente: find é o texto que está lá agora, replace é o que entra no lugar. Use cortex-write para criar um arquivo ou substituir todo o seu conteúdo.",
    dynamicTitle: "Arquivo editado: {{path}}",
    plannedTitle: "Editar {{path}}",
    status: {
      loading: "Editando...",
      done: "Arquivo editado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description: "Arquivo que você quer editar",
      },
      find: {
        label: "Buscar",
        description:
          "Texto exato deste arquivo, copiado como o cortex-read mostra e longo o bastante para estar em um só lugar. As prévias de arquivos nas suas instruções são encurtadas e unidas com ·, então nunca coincidem",
      },
      replace: {
        label: "Substituir",
        description:
          "O texto que entra no lugar. Vazio apaga o trecho. Para inserir algo, repita o texto de find e acrescente o novo",
      },
      replaceAll: {
        label: "Alterar em todos os lugares",
        description:
          "Só quando o texto deve mudar em todos os lugares, por exemplo um nome. Caso contrário, um texto que aparece mais de uma vez é recusado e os lugares são mostrados",
      },
    },
    submitButton: {
      label: "Aplicar",
      loadingText: "Aplicando...",
    },
    response: {
      path: { content: "Caminho" },
      size: { text: "Tamanho" },
      replacements: { text: "Alterações" },
      updatedAt: { content: "Atualização" },
      revisionId: { content: "Revisão" },
      diff: { content: "O que mudou" },
      pinned: { text: "Fixado" },
      pinFits: { text: "Cabe no prompt" },
      note: { content: "Nota sobre a fixação" },
    },
    errors: {
      validation: {
        title: "Entrada inválida",
        description: "Confira path e os campos de busca e substituição",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor",
      },
      unauthorized: {
        title: "Sessão não iniciada",
        description: "Entre para continuar",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode editar este arquivo",
      },
      notFound: {
        title: "Não encontrado",
        description: "O arquivo não existe",
        noSuchName:
          "Nada foi alterado: {{path}} não existe e nenhum arquivo em {{roots}} se chama {{name}}.\n\nPara criá-lo, chame {{writeTool}} com este caminho e o conteúdo completo. Para encontrar um arquivo existente, chame {{listTool}}.",
        existingFiles:
          "Arquivos existentes em pastas próximas. Para editar um deles, copie o caminho exato.\n{{files}}",
        findPath:
          "Nada foi alterado: o arquivo não existe.\n\nProcure com {{listTool}} e tente novamente com o caminho completo.",
        candidates:
          "Nada foi alterado: {{path}} não existe.\n\nArquivos com o mesmo nome em outros lugares: {{candidates}}. Se você quer um deles, edite com o caminho completo. Para criar {{path}}, chame {{writeTool}} com o conteúdo completo.",
      },
      findNotFoundFile:
        'Texto não encontrado: "{{snippet}}" em {{path}}. Nada foi alterado. O arquivo agora:\n{{text}}\nCopie daqui para find o texto que quer alterar.',
      findNotFoundClosest:
        'Texto não encontrado: "{{snippet}}" em {{path}}. Nada foi alterado. O trecho mais parecido do arquivo:\n{{closest}}\nCopie daqui para find o texto que quer alterar.',
      findMany:
        "Este texto aparece {{count}} vezes em {{path}}. Nada foi alterado. Copie para find mais texto ao redor do lugar certo, para que só coincida ali, ou envie replaceAll true para alterar todos. Os lugares:\n{{places}}",
      tooLarge:
        "{{path}} é grande demais para editar aqui. Nada foi alterado. Altere com um comando, por exemplo sed.",
      notText:
        "{{path}} não é texto UTF-8 e uma edição estragaria o arquivo. Nada foi alterado. Altere com um comando.",
      findNotFound:
        'Não encontramos "{{snippet}}" em {{path}}. Nada foi alterado. Leia o arquivo com cortex-read e tente de novo com o texto exato.',
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro na edição",
      },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte as alterações primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "O arquivo mudou durante a edição",
      },
    },
    success: {
      title: "Arquivo editado",
      description: "Alterações salvas",
    },
  },
};
