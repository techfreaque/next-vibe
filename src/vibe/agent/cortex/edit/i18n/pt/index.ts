import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  patch: {
    title: "Editar arquivo",
    titleShort: "Editar arquivo",
    description:
      "Edite parte de um arquivo existente. Informe sempre path. Para substituir um trecho, envie find e replace juntos. Para substituir um intervalo de linhas, envie startLine, endLine e newContent. Use cortex-write para criar um arquivo ou substituir todo o seu conteúdo.",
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
          "Texto exato deste arquivo, copiado como o cortex-read mostra. As prévias de arquivos nas suas instruções são encurtadas e unidas com ·, então nunca coincidem. A edição substitui todas as ocorrências sem precisar de replace_all.",
      },
      replace: {
        label: "Substituir",
        description: "Texto que entra no lugar do trecho encontrado",
      },
      startLine: {
        label: "Linha inicial",
        description:
          "Primeira linha a substituir. Envie sempre endLine junto; o mesmo número substitui uma única linha.",
      },
      endLine: {
        label: "Linha final",
        description:
          "Última linha a substituir, inclusive. Obrigatória com startLine; o mesmo número de startLine substitui uma linha.",
      },
      newContent: {
        label: "Novo conteúdo",
        description:
          "Texto que substituirá as linhas selecionadas. Envie startLine e endLine junto com newContent. Para substituir o arquivo inteiro, use cortex-write.",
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
          "Não há nenhum arquivo chamado {{name}} em {{roots}}. Para criá-lo, chame {{writeTool}} com o caminho {{path}}. Para encontrar um arquivo existente, chame {{listTool}}.",
        existingFiles:
          "Os arquivos abaixo já estão nesta pasta. Para editar um deles, copie o caminho exato.\n{{files}}",
        findPath:
          "Arquivo não encontrado. Procure com {{listTool}} e tente novamente com o caminho completo.",
        candidates:
          "Não há arquivo em {{path}}. Arquivos com o nome {{name}}: {{candidates}}. Edite de novo com o caminho completo do arquivo certo.",
      },
      findNotFoundClosest:
        'Texto não encontrado: "{{snippet}}" em {{path}}. As linhas mais parecidas do arquivo:\n{{closest}}\nTente de novo com o texto exato dessas linhas ou substitua-as com startLine {{startLine}} e endLine {{endLine}}.',
      findNotFound:
        'Não encontramos "{{snippet}}" em {{path}}. Leia o arquivo com cortex-read e tente de novo com o texto exato.',
      lineRangeOutOfBounds:
        "O intervalo {{startLine}}-{{endLine}} está fora do arquivo, que tem {{lineCount}} linhas.",
      missingEditStrategy:
        "Informe find + replace ou startLine + endLine + newContent. Recebemos: {{provided}}. Para substituir o arquivo inteiro, use {{writeTool}}.",
      noParamsProvided: "nada",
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
