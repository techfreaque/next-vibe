/**
 * Traduções da API do navegador (português do Brasil)
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  click: {
    title: "Clicar no elemento",
    titleShort: "Clicar",
    description:
      "Clique no elemento pelo UID. Antes, gere um snapshot da página com take-snapshot.",
    dynamicTitle: "Clicar em {{uid}}",

    form: {
      label: "Clicar no elemento",
      description: "Clique em um elemento da página",
      fields: {
        uid: {
          label: "UID do elemento",
          description: "UID do elemento no snapshot da página",
          placeholder: "Insira o UID do elemento",
        },
        dblClick: {
          label: "Clique duplo",
          description: "Use true para dar um clique duplo. O padrão é false.",
        },
      },
    },

    response: {
      success: "Clique efetuado",
      result: "Resultado do clique",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao clicar",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para clicar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Este clique não é permitido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o elemento solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao clicar",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao clicar",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao clicar",
      },
    },

    success: {
      title: "Clique efetuado",
      description: "Clique efetuado no elemento",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  "close-page": {
    title: "Fechar página",
    titleShort: "Fechar página",
    description:
      "Feche a página atual da sessão. A sessão precisa manter pelo menos uma página aberta.",

    form: {
      label: "Fechar página",
      description: "Feche uma página do navegador pelo índice",
      fields: {
        pageIdx: {
          label: "Índice da página",
          description:
            "Índice da página a fechar. Use list_pages para ver as páginas.",
          placeholder: "Insira o índice da página (por exemplo, 0)",
        },
      },
    },

    response: {
      success: "Página fechada",
      result: "Resultado do fechamento da página",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao fechar a página",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para fechar páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido fechar esta página",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a página solicitada",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao fechar a página",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao fechar a página",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao fechar a página",
      },
    },

    success: {
      title: "Página fechada",
      description: "A página foi fechada",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      navigationAutomation: "Automação de navegação",
    },
  },
  drag: {
    title: "Arrastar elemento",
    titleShort: "Arrastar",
    description:
      "Arraste um elemento sobre outro usando os UIDs fornecidos por take-snapshot.",
    dynamicTitle: "Arrastar {{from}} → {{to}}",

    form: {
      label: "Arrastar elemento",
      description: "Arraste um elemento sobre outro",
      fields: {
        from_uid: {
          label: "UID do elemento de origem",
          description: "UID do elemento a arrastar",
          placeholder: "Insira o UID do elemento de origem",
        },
        to_uid: {
          label: "UID do elemento de destino",
          description: "UID do elemento onde você quer soltar o item",
          placeholder: "Insira o UID do elemento de destino",
        },
      },
    },

    response: {
      success: "Elemento arrastado",
      result: "Resultado da operação de arrastar",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao arrastar o elemento",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para arrastar elementos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido arrastar este elemento",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o elemento solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao arrastar o elemento",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao arrastar o elemento",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao arrastar o elemento",
      },
    },

    success: {
      title: "Elemento arrastado",
      description: "O elemento foi arrastado",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  fill: {
    title: "Preencher",
    titleShort: "Preencher",
    description:
      "Digite em um campo input ou textarea, ou escolha uma opção da lista pelo UID. Use take-snapshot para obter os UIDs.",
    dynamicTitle: "Preencher {{uid}}",

    form: {
      label: "Preencher elemento",
      description: "Digite texto em um campo do formulário",
      fields: {
        uid: {
          label: "UID do elemento",
          description: "UID do elemento no snapshot da página",
          placeholder: "Insira o UID do elemento",
        },
        value: {
          label: "Valor",
          description: "Valor a preencher",
          placeholder: "Insira o valor",
        },
      },
    },

    response: {
      success: "Campo preenchido",
      result: "Resultado do preenchimento",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao preencher o campo",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para preencher campos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido preencher este campo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao preencher o campo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao preencher o campo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao preencher o campo",
      },
    },

    success: {
      title: "Campo preenchido",
      description: "O campo foi preenchido",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  "fill-form": {
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
    title: "Preencher formulário",
    titleShort: "Preencher formulário",
    description:
      "Preencha vários campos de uma vez com uma lista de UIDs. Isso reduz o número de chamadas a fill.",

    form: {
      label: "Preencher campos do formulário",
      description: "Preencha vários campos do formulário de uma vez",
      fields: {
        elements: {
          label: "Campos do formulário",
          description: "Lista de elementos do snapshot que você quer preencher",
          placeholder: "Insira os campos do formulário em um array JSON",
          uid: {
            label: "UID do elemento",
            description: "Identificador único do campo a preencher",
          },
          value: {
            label: "Valor",
            description: "Valor a inserir no campo",
          },
        },
      },
    },

    response: {
      success: "Formulário preenchido",
      result: {
        title: "Resultado",
        description: "Resultado do preenchimento do formulário",
        filled: "Todos os campos preenchidos",
        filledCount: "Total de campos preenchidos",
        elements: {
          uid: "UID do elemento",
          filled: "Preenchido",
        },
      },
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao preencher o formulário",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para preencher formulários",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido preencher este formulário",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao preencher o formulário",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao preencher o formulário",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao preencher o formulário",
      },
    },

    success: {
      title: "Formulário preenchido",
      description: "Todos os campos do formulário foram preenchidos",
    },
  },
  "handle-dialog": {
    title: "Responder à caixa de diálogo",
    titleShort: "Caixa de diálogo",
    description:
      "Aceite ou dispense uma caixa de diálogo do navegador (alert/confirm/prompt). Faça a chamada antes da ação que abre a caixa.",
    dynamicTitle: "Caixa de diálogo ({{action}})",

    form: {
      label: "Responder à caixa de diálogo do navegador",
      description: "Aceite ou dispense uma caixa de diálogo do navegador",
      fields: {
        action: {
          label: "Ação",
          description:
            "Indique se quer dispensar ou aceitar a caixa de diálogo",
          placeholder: "Selecione a ação",
          options: {
            accept: "Aceitar",
            dismiss: "Dispensar",
          },
        },
        promptText: {
          label: "Texto da resposta",
          description: "Texto opcional para preencher na caixa de diálogo",
          placeholder: "Insira o texto da resposta (opcional)",
        },
      },
    },

    response: {
      success: "Caixa de diálogo respondida",
      result: "Resultado da interação com a caixa de diálogo",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao interagir com a caixa de diálogo",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para interagir com caixas de diálogo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido interagir com esta caixa de diálogo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao interagir com a caixa de diálogo",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao interagir com a caixa de diálogo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao interagir com a caixa de diálogo",
      },
    },

    success: {
      title: "Caixa de diálogo respondida",
      description: "A interação com a caixa de diálogo foi concluída",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      dialogAutomation: "Automação de caixas de diálogo",
    },
  },
  hover: {
    title: "Passar o mouse",
    titleShort: "Passar o mouse",
    description:
      "Passe o mouse sobre um elemento pelo UID para exibir uma dica ou revelar controles ocultos.",
    dynamicTitle: "Passar o mouse sobre {{uid}}",

    form: {
      label: "Passar o mouse sobre o elemento",
      description: "Mova o cursor do mouse sobre um elemento",
      fields: {
        uid: {
          label: "UID do elemento",
          description: "UID do elemento no snapshot da página",
          placeholder: "Insira o UID do elemento",
        },
      },
    },

    response: {
      success: "Cursor posicionado",
      result: "Resultado do movimento do cursor",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao mover o cursor sobre o elemento",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para mover o cursor sobre elementos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido mover o cursor sobre este elemento",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao mover o cursor sobre o elemento",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao mover o cursor sobre o elemento",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao mover o cursor sobre o elemento",
      },
    },

    success: {
      title: "Cursor posicionado",
      description: "O cursor está sobre o elemento",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  "press-key": {
    title: "Pressionar tecla",
    titleShort: "Pressionar tecla",
    dynamicTitle: "Tecla {{key}}",
    description: "Pressione uma tecla ou uma combinação de teclas",
    form: {
      label: "Pressionar tecla",
      description: "Pressione uma tecla ou uma combinação de teclas",
      fields: {
        key: {
          label: "Tecla",
          description:
            "Uma tecla ou combinação, como Enter, Control+A ou Control+Shift+R",
          placeholder: "Insira uma tecla ou combinação",
        },
      },
    },
    response: {
      success: "Comando de teclado enviado",
      result: "Resultado do comando de teclado",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao enviar o comando de teclado",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para enviar comandos de teclado",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Este comando de teclado não é permitido",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao enviar o comando de teclado",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao enviar o comando de teclado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao enviar o comando de teclado",
      },
    },
    success: {
      title: "Comando de teclado enviado",
      description: "A tecla foi pressionada",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  "upload-file": {
    title: "Enviar arquivo",
    titleShort: "Enviar",
    dynamicTitle: "Enviar {{file}}",
    description: "Envie um arquivo pelo elemento indicado",
    form: {
      label: "Enviar arquivo",
      description: "Envie um arquivo pelo campo de seleção de arquivos",
      fields: {
        uid: {
          label: "UID do elemento",
          description:
            "UID do campo de arquivo ou do elemento que abre a janela de seleção de arquivos",
          placeholder: "Insira o UID do elemento",
        },
        filePaths: {
          label: "Caminhos dos arquivos",
          description:
            "Caminho absoluto do arquivo. Se o campo aceitar vários arquivos, informe mais de um caminho. Use arquivos na pasta do projeto ou na pasta temporária do sistema.",
          placeholder: "/tmp/photo.png",
        },
        includeSnapshot: {
          label: "Incluir snapshot",
          description: "Retorne um snapshot da página após o envio",
        },
      },
    },
    response: {
      success: "Arquivo enviado",
      result: "Resultado do envio do arquivo",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao enviar o arquivo",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para enviar arquivos",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido enviar este arquivo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao enviar o arquivo",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao enviar o arquivo",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao enviar o arquivo",
      },
    },
    success: {
      title: "Arquivo enviado",
      description: "O envio do arquivo foi concluído",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      inputAutomation: "Automação de entrada",
    },
  },
  "list-pages": {
    title: "Listar páginas",
    titleShort: "Páginas",
    description:
      "Liste as páginas abertas no navegador e suas URLs. Cada sessão tem uma aba, que new-page substitui.",
    form: {
      label: "Listar páginas",
      description: "Consulte todas as páginas abertas no navegador",
      fields: {},
    },
    response: {
      success: "Páginas listadas",
      result: {
        title: "Resultado",
        description: "Resultado da consulta de páginas",
        pages: {
          idx: "Índice",
          title: "Título",
          url: "URL",
          active: "Ativa",
        },
        totalCount: "Total",
      },
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao listar as páginas",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para listar páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido listar as páginas",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao listar as páginas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao listar as páginas",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao listar as páginas",
      },
    },
    success: {
      title: "Páginas listadas",
      description: "A lista de páginas abertas está pronta",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      navigationAutomation: "Automação de navegação",
    },
  },
  "navigate-page": {
    title: "Navegar na página",
    titleShort: "Navegar",
    dynamicTitle: "Navegar até {{target}}",
    description:
      "Abra uma URL, volte, avance ou recarregue a página da sessão. Use esta ferramenta na mesma aba. Use new-page para abrir outra.",
    form: {
      label: "Navegar na página",
      description: "Abra uma URL na página selecionada ou percorra o histórico",
      fields: {
        type: {
          label: "Tipo de navegação",
          description:
            "Abra uma URL, volte ou avance no histórico, ou recarregue a página",
          placeholder: "Selecione o tipo de navegação",
          options: {
            url: "URL",
            back: "Voltar",
            forward: "Avançar",
            reload: "Recarregar",
          },
        },
        url: {
          label: "URL",
          description: "URL de destino (apenas para type=url)",
          placeholder: "Insira a URL",
        },
        ignoreCache: {
          label: "Ignorar cache",
          description: "Escolha se quer ignorar o cache ao recarregar a página",
          placeholder: "Ignorar cache",
        },
        timeout: {
          label: "Tempo limite",
          description:
            "Tempo máximo de espera em milissegundos (0 usa o padrão)",
          placeholder: "Insira o tempo limite",
        },
      },
    },
    response: {
      success: "Navegação concluída",
      result: "Resultado da navegação",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante a navegação",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para navegar pelas páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "A navegação nesta página não é permitida",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor durante a navegação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a navegação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a navegação",
      },
    },
    success: {
      title: "Navegação concluída",
      description: "A navegação na página foi concluída",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      navigationAutomation: "Automação de navegação",
    },
  },
  "new-page": {
    title: "Nova página",
    titleShort: "Nova página",
    dynamicTitle: "Abrir {{url}} em nova aba",
    description:
      "Abre uma URL em uma nova aba do navegador compartilhado. As chamadas seguintes usam essa aba. Como visitante: incognito=true. Tamanho de celular: browser-emulate com viewport. Imagem: browser-take-screenshot.",
    form: {
      label: "Nova página",
      description: "Crie uma página no navegador e carregue uma URL",
      fields: {
        url: {
          label: "URL",
          description: "URL a abrir na nova página",
          placeholder: "Insira a URL",
        },
        replacePage: {
          label: "Substituir página",
          description: "Feche as páginas abertas antes de abrir a nova",
        },
        incognito: {
          label: "Anônima",
          description:
            "Abra como visitante, sem os logins do navegador. Todos os agentes compartilham uma única janela anônima e os cookies dela",
        },
        fresh: {
          label: "Visitante novo",
          description:
            "Só se o teste precisar de um visitante que ninguém viu. Antes, limpa os cookies, o armazenamento e o cache da janela anônima",
        },
        background: {
          label: "Segundo plano",
          description: "Abra a página em segundo plano",
        },
        timeout: {
          label: "Tempo limite",
          description:
            "Tempo máximo de espera em milissegundos (0 usa o padrão)",
          placeholder: "Insira o tempo limite",
        },
      },
    },
    response: {
      success: "Nova página aberta",
      result: "Resultado da abertura da nova página",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao abrir a nova página",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para abrir novas páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido abrir uma nova página",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao abrir a nova página",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao abrir a nova página",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao abrir a nova página",
      },
    },
    success: {
      title: "Nova página aberta",
      description: "A nova página foi aberta",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      navigationAutomation: "Automação de navegação",
    },
  },
  "select-page": {
    title: "Selecionar página",
    titleShort: "Selecionar página",
    dynamicTitle: "Selecionar {{page}}",
    description:
      "Mude a página da sessão pelo índice. Use list-pages para consultar o índice. A aba acompanhada pela sessão continua a mesma.",
    form: {
      label: "Selecionar página",
      description: "Selecione uma página pelo índice",
      fields: {
        pageIdx: {
          label: "Índice da página",
          description:
            "Índice da página a selecionar. Use list_pages para ver as páginas.",
          placeholder: "Insira o índice da página",
        },
      },
    },
    response: {
      success: "Página selecionada",
      result: "Resultado da seleção de página",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao selecionar a página",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para selecionar páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido selecionar esta página",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao selecionar a página",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao selecionar a página",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao selecionar a página",
      },
    },
    success: {
      title: "Página selecionada",
      description: "A página foi selecionada",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      navigationAutomation: "Automação de navegação",
    },
  },
  emulate: {
    title: "Emular",
    titleShort: "Emular",
    description:
      "Defina o tamanho da tela (viewport, por exemplo um celular), o modo claro ou escuro, as condições de rede (offline/3G/4G) ou o limite de CPU na página atual. Cada chamada restaura os campos omitidos. A mudança no user agent só vale a partir da próxima navegação. Recarregue a página depois de definir o valor.",
    dynamicTitle: "Emular {{config}}",
    form: {
      label: "Emular dispositivo",
      description: "Emule as condições de rede e a limitação de CPU",
      fields: {
        networkConditions: {
          label: "Condições de rede",
          description: "Limite a rede. Para desativar, escolha Sem emulação.",
          placeholder: "Selecione a condição de rede",
          options: {
            noEmulation: "Sem emulação",
            offline: "Sem conexão",
            slow3g: "3G lento",
            fast3g: "3G rápido",
            slow4g: "4G lento",
            fast4g: "4G rápido",
          },
        },
        javaScript: {
          label: "JavaScript",
          description:
            "Desative para carregar as páginas sem executar os scripts",
        },
        cpuThrottlingRate: {
          label: "Fator de limitação da CPU",
          description:
            "Fator de desaceleração da CPU (de 1 a 20, com 1 para desativar)",
          placeholder: "Insira o fator de limitação",
        },
      },
    },
    response: {
      success: "Emulação concluída",
      result: "Resultado da emulação",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante a emulação",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para emular recursos do dispositivo",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido emular o dispositivo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor durante a emulação",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a emulação",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a emulação",
      },
    },
    success: {
      title: "Emulação concluída",
      description: "A emulação dos recursos do dispositivo foi concluída",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      performanceAutomation: "Automação de desempenho",
    },
  },
  "resize-page": {
    title: "Redimensionar página",
    titleShort: "Redimensionar",
    dynamicTitle: "Redimensionar para {{width}}x{{height}}",
    description: "Defina o tamanho da área visível do navegador em pixels.",
    form: {
      label: "Redimensionar página",
      description: "Redimensione a página para as dimensões informadas",
      fields: {
        width: {
          label: "Largura",
          description: "Largura da página em pixels",
          placeholder: "Insira a largura",
        },
        height: {
          label: "Altura",
          description: "Altura da página em pixels",
          placeholder: "Insira a altura",
        },
      },
    },
    response: {
      success: "Página redimensionada",
      result: "Resultado do redimensionamento da página",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao redimensionar a página",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para redimensionar páginas",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido redimensionar esta página",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao redimensionar a página",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao redimensionar a página",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao redimensionar a página",
      },
    },
    success: {
      title: "Página redimensionada",
      description: "O redimensionamento da página foi concluído",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      viewportAutomation: "Automação da área visível",
    },
  },
  "evaluate-script": {
    title: "Executar script",
    titleShort: "Executar script",
    description:
      "Execute JavaScript na página e retorne o resultado. Use para consultar informações que take-snapshot não mostra.",
    dynamicTitle: "Script ({{snippet}})",
    form: {
      label: "Executar script",
      description: "Execute JavaScript na página do navegador",
      fields: {
        function: {
          label: "Função",
          description: "Declaração da função JavaScript a executar",
          placeholder: "() => { return document.title; }",
        },
        args: {
          label: "Argumentos",
          description:
            "Lista opcional de argumentos (UIDs de elementos) para passar à função",
          placeholder: '[{"uid": "element-uid"}]',
          uid: {
            label: "UID do elemento",
            description: "Identificador único de um elemento da página",
          },
        },
      },
    },
    response: {
      success: "Script executado",
      result: {
        title: "Resultado",
        description: "Resultado da execução do script",
        executed: "Executado",
        result: "Valor retornado",
      },
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao executar o script",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para executar scripts",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido executar este script",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao executar o script",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao executar o script",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao executar o script",
      },
    },
    success: {
      title: "Script executado",
      description: "A execução do JavaScript foi concluída",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      scriptExecution: "Execução de scripts",
    },
  },
  "get-console-message": {
    title: "Consultar mensagem do console",
    titleShort: "Mensagem do console",
    description:
      "Leia a mensagem completa pelo msgid retornado por list-console-messages.",
    dynamicTitle: "Console #{{id}}",
    form: {
      label: "Consultar mensagem do console",
      description: "Consulte uma mensagem específica do console",
      fields: {
        msgid: {
          label: "ID da mensagem",
          description:
            "Identificador msgid de uma mensagem na lista do console",
          placeholder: "Insira o ID da mensagem",
        },
      },
    },
    response: {
      success: "Mensagem do console consultada",
      result: "Resultado da consulta da mensagem do console",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao consultar a mensagem do console",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para consultar mensagens do console",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido consultar mensagens do console",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao consultar a mensagem do console",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao consultar a mensagem do console",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao consultar a mensagem do console",
      },
    },
    success: {
      title: "Mensagem do console consultada",
      description: "A mensagem do console foi localizada",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      debugging: "Depuração",
    },
  },
  "list-console-messages": {
    title: "Listar mensagens do console",
    titleShort: "Log do console",
    description:
      "Liste as mensagens do console desde a última navegação. Filtre por tipo (error/warn/log). Use após uma ação para detectar erros de JS.",
    form: {
      label: "Listar mensagens do console",
      description: "Consulte todas as mensagens do console da página",
      fields: {
        includePreservedMessages: {
          label: "Incluir mensagens anteriores",
          description:
            "Use true para incluir as mensagens preservadas das últimas 3 navegações",
          placeholder: "false",
        },
        pageIdx: {
          label: "Índice da página",
          description:
            "Número da página de resultados. Começa em 0. Deixe em branco para ver a primeira.",
          placeholder: "Insira o índice da página",
        },
        pageSize: {
          label: "Tamanho da página",
          description:
            "Número máximo de mensagens por página. Deixe em branco para retornar todas.",
          placeholder: "Insira o tamanho da página",
        },
        types: {
          label: "Tipos de mensagem",
          description:
            "Escolha os tipos de mensagem que você quer consultar. Deixe em branco para ver todos.",
          placeholder: "Selecione os tipos de mensagem",
          options: {
            log: "Log",
            debug: "Depuração",
            info: "Informação",
            error: "Erro",
            warn: "Aviso",
            dir: "Dir",
            dirxml: "Dirxml",
            table: "Tabela",
            trace: "Rastreamento",
            clear: "Limpeza",
            startGroup: "Início de grupo",
            startGroupCollapsed: "Início de grupo recolhido",
            endGroup: "Fim do grupo",
            assert: "Verificação",
            profile: "Início do perfil",
            profileEnd: "Fim do perfil",
            count: "Contagem",
            timeEnd: "Fim da medição",
            verbose: "Detalhado",
            issue: "Problema",
          },
        },
      },
    },
    response: {
      success: "Mensagens do console consultadas",
      result: {
        title: "Resultado",
        description: "Resultado da listagem de mensagens do console",
        messages: {
          msgid: "ID da mensagem",
          type: "Tipo",
          text: "Mensagem",
          timestamp: "Data e hora",
        },
        totalCount: "Total",
      },
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao listar as mensagens do console",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para listar mensagens do console",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido listar mensagens do console",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao listar as mensagens do console",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao listar as mensagens do console",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao listar as mensagens do console",
      },
    },
    success: {
      title: "Mensagens do console consultadas",
      description: "As mensagens do console foram localizadas",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      debugging: "Depuração",
    },
  },
  "get-network-request": {
    title: "Consultar requisição de rede",
    titleShort: "Requisição de rede",
    description:
      "Veja todos os detalhes de uma requisição, como cabeçalhos e corpo, pelo reqid retornado por list-network-requests.",
    dynamicTitle: "Requisição #{{id}}",
    form: {
      label: "Consultar requisição de rede",
      description:
        "Consulte uma requisição de rede específica ou a que estiver selecionada",
      fields: {
        reqid: {
          label: "ID da requisição",
          description:
            "Identificador reqid da requisição. Deixe em branco para usar a requisição selecionada no DevTools.",
          placeholder: "Insira o ID da requisição",
        },
        maxBodyLength: {
          label: "Tamanho máximo do corpo",
          description:
            "Limite de caracteres para o corpo da requisição ou da resposta no resultado. Ao ultrapassar o limite, o texto é cortado e aparece um aviso. Deixe em branco para retornar o texto completo.",
          placeholder: "Por exemplo, 10000",
        },
      },
    },
    response: {
      success: "Requisição de rede consultada",
      result: "Resultado da consulta da requisição de rede",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao consultar a requisição",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para consultar requisições de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido consultar requisições de rede",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao consultar a requisição de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao consultar a requisição de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao consultar a requisição de rede",
      },
    },
    success: {
      title: "Requisição de rede consultada",
      description: "A requisição de rede foi localizada",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      networkAnalysis: "Análise de rede",
    },
  },
  "list-network-requests": {
    title: "Listar requisições de rede",
    titleShort: "Log de rede",
    description:
      "Liste as requisições de rede desde a última navegação. Filtre por tipo de recurso (fetch/xhr/doc). Use para inspecionar chamadas à API.",
    form: {
      label: "Listar requisições de rede",
      description: "Consulte todas as requisições de rede da página",
      fields: {
        includePreservedRequests: {
          label: "Incluir requisições anteriores",
          description:
            "Use true para incluir as requisições preservadas das últimas 3 navegações",
          placeholder: "false",
        },
        pageIdx: {
          label: "Índice da página",
          description:
            "Número da página de resultados. Começa em 0. Deixe em branco para ver a primeira.",
          placeholder: "Insira o índice da página",
        },
        pageSize: {
          label: "Tamanho da página",
          description:
            "Número máximo de requisições por página. Deixe em branco para retornar todas.",
          placeholder: "Insira o tamanho da página",
        },
        resourceTypes: {
          label: "Tipos de recurso",
          description:
            "Escolha os tipos de recurso das requisições que você quer consultar. Deixe em branco para ver todos.",
          placeholder: "Selecione os tipos de recurso",
          options: {
            document: "Documento",
            stylesheet: "Folha de estilos",
            image: "Imagem",
            media: "Mídia",
            font: "Fonte",
            script: "Script",
            texttrack: "Faixa de texto",
            xhr: "XHR",
            fetch: "Fetch",
            prefetch: "Busca antecipada",
            eventsource: "Fonte de eventos",
            websocket: "WebSocket",
            manifest: "Manifesto",
            signedexchange: "Troca assinada",
            ping: "Ping",
            cspviolationreport: "Relatório de violação da CSP",
            preflight: "Verificação prévia",
            fedcm: "FedCM",
            other: "Outro",
          },
        },
      },
    },
    response: {
      success: "Requisições de rede consultadas",
      result: {
        title: "Resultado",
        description: "Resultado da listagem de requisições de rede",
        requests: {
          reqid: "ID da requisição",
          url: "URL",
          method: "Método",
          status: "Status",
          type: "Tipo",
        },
        totalCount: "Total",
      },
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao listar as requisições",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para listar requisições de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido listar requisições de rede",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao listar as requisições de rede",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao listar as requisições de rede",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao listar as requisições de rede",
      },
    },
    success: {
      title: "Requisições de rede consultadas",
      description: "As requisições de rede foram localizadas",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      networkAnalysis: "Análise de rede",
    },
  },
  "performance-analyze-insight": {
    title: "Analisar diagnóstico de desempenho",
    titleShort: "Diagnóstico de desempenho",
    description:
      "Consulte um diagnóstico específico do rastreamento, como DocumentLatency ou LCPBreakdown. Faça a chamada após performance-stop-trace.",
    form: {
      label: "Analisar diagnóstico de desempenho",
      description: "Consulte os detalhes de um diagnóstico de desempenho",
      fields: {
        insightSetId: {
          label: "ID do conjunto de diagnósticos",
          description:
            "ID do conjunto de diagnósticos. Use apenas os IDs da lista de conjuntos disponíveis.",
          placeholder: "Insira o ID do conjunto de diagnósticos",
        },
        insightName: {
          label: "Nome do diagnóstico",
          description:
            "Nome do diagnóstico que você quer consultar, como DocumentLatency ou LCPBreakdown",
          placeholder: "Insira o nome do diagnóstico",
        },
      },
    },
    response: {
      success: "Diagnóstico de desempenho analisado",
      result: "Resultado da análise do diagnóstico de desempenho",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao analisar o diagnóstico de desempenho",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para analisar diagnósticos de desempenho",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido analisar diagnósticos de desempenho",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao analisar o diagnóstico de desempenho",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao analisar o diagnóstico de desempenho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description:
          "Ocorreu um conflito ao analisar o diagnóstico de desempenho",
      },
    },
    success: {
      title: "Diagnóstico de desempenho analisado",
      description: "A análise do diagnóstico de desempenho foi concluída",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      performanceAutomation: "Automação de desempenho",
    },
  },
  "performance-start-trace": {
    title: "Iniciar rastreamento de desempenho",
    titleShort: "Iniciar rastreamento",
    description:
      "Inicie um rastreamento de desempenho para coletar Core Web Vitals e métricas de carregamento. Para encerrar, use performance-stop-trace.",
    form: {
      label: "Iniciar rastreamento de desempenho",
      description: "Comece a gravar as métricas de desempenho da página",
      fields: {
        reload: {
          label: "Recarregar página",
          description:
            "Escolha se quer recarregar a página automaticamente após o início do rastreamento",
          placeholder: "true",
        },
        autoStop: {
          label: "Encerrar automaticamente",
          description: "Escolha se quer encerrar a gravação automaticamente",
          placeholder: "true",
        },
      },
    },
    response: {
      success: "Rastreamento de desempenho iniciado",
      result: "Resultado do início do rastreamento de desempenho",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao iniciar o rastreamento de desempenho",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para iniciar rastreamentos de desempenho",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido iniciar rastreamentos de desempenho",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao iniciar o rastreamento de desempenho",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao iniciar o rastreamento de desempenho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description:
          "Ocorreu um conflito ao iniciar o rastreamento de desempenho",
      },
    },
    success: {
      title: "Rastreamento de desempenho iniciado",
      description: "A gravação das métricas de desempenho começou",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      performanceAutomation: "Automação de desempenho",
    },
  },
  "performance-stop-trace": {
    title: "Encerrar rastreamento de desempenho",
    titleShort: "Encerrar rastreamento",
    description:
      "Encerre o rastreamento ativo e retorne as métricas de desempenho com os IDs dos conjuntos de diagnósticos para usar em performance-analyze-insight.",
    form: {
      label: "Encerrar rastreamento de desempenho",
      description: "Encerre a gravação de desempenho em andamento",
      fields: {},
    },
    response: {
      success: "Rastreamento de desempenho encerrado",
      result: "Resultado do encerramento do rastreamento, com métricas",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "Ocorreu um erro de rede ao encerrar o rastreamento de desempenho",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description:
          "Você não tem permissão para encerrar rastreamentos de desempenho",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido encerrar rastreamentos de desempenho",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao encerrar o rastreamento de desempenho",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao encerrar o rastreamento de desempenho",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description:
          "Ocorreu um conflito ao encerrar o rastreamento de desempenho",
      },
    },
    success: {
      title: "Rastreamento de desempenho encerrado",
      description: "A gravação das métricas de desempenho terminou",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      performanceAutomation: "Automação de desempenho",
    },
  },
  "take-screenshot": {
    title: "Capturar tela",
    titleShort: "Captura de tela",
    dynamicTitle: "Captura de tela de {{target}}",
    description:
      "Retorne uma imagem da página ou de um elemento para conferir o estado da interface.",
    form: {
      label: "Capturar tela",
      description:
        "Capture uma imagem da página do navegador ou de um elemento",
      fields: {
        uid: {
          label: "UID do elemento",
          description:
            "UID do elemento que você quer capturar. Deixe em branco para capturar a página inteira.",
          placeholder: "Insira o UID do elemento",
        },
        fullPage: {
          label: "Página inteira",
          description:
            "Use true para capturar a página inteira, incluindo o que está fora da área visível. Incompatível com uid.",
          placeholder: "false",
        },
        format: {
          label: "Formato",
          description: "Formato do arquivo da captura de tela. O padrão é png.",
          placeholder: "png",
          options: {
            png: "PNG",
            jpeg: "JPEG",
            webp: "WebP",
          },
        },
        quality: {
          label: "Qualidade",
          description:
            "Qualidade de compressão para JPEG e WebP (0-100). Valores maiores melhoram a qualidade e aumentam o tamanho do arquivo. O valor não se aplica a PNG.",
          placeholder: "80",
        },
        filePath: {
          label: "Caminho do arquivo",
          description:
            "Para salvar a captura em arquivo sem anexá-la à resposta, informe um caminho absoluto ou relativo à pasta de trabalho atual",
          placeholder: "/path/to/screenshot.png",
        },
      },
    },
    response: {
      success: "Captura de tela concluída",
      result: "Resultado da captura de tela",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao capturar a tela",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para capturar a tela",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido capturar a tela",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao capturar a tela",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao capturar a tela",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao capturar a tela",
      },
    },
    success: {
      title: "Captura de tela concluída",
      description: "A captura de tela está pronta",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      captureAutomation: "Automação de capturas",
    },
  },
  "take-snapshot": {
    title: "Gerar snapshot",
    titleShort: "Snapshot",
    description:
      "Obtenha a árvore de acessibilidade (a11y) da página em texto. Use antes de click, fill ou drag para obter os UIDs dos elementos.",
    form: {
      label: "Gerar snapshot",
      description:
        "Gere um snapshot em texto da página a partir da árvore de acessibilidade (a11y)",
      fields: {
        verbose: {
          label: "Detalhado",
          description:
            "Escolha se quer incluir todos os dados disponíveis na árvore de acessibilidade (a11y) completa. O padrão é false.",
          placeholder: "false",
        },
        filePath: {
          label: "Caminho do arquivo",
          description:
            "Para salvar o snapshot em arquivo sem anexá-lo à resposta, informe um caminho absoluto ou relativo à pasta de trabalho atual",
          placeholder: "/path/to/snapshot.txt",
        },
      },
    },
    response: {
      success: "Snapshot gerado",
      result: "Resultado da geração do snapshot",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede ao gerar o snapshot",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para gerar snapshots",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido gerar snapshots",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao gerar o snapshot",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao gerar o snapshot",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao gerar o snapshot",
      },
    },
    success: {
      title: "Snapshot gerado",
      description: "O snapshot da página está pronto",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      captureAutomation: "Automação de capturas",
    },
  },
  "wait-for": {
    title: "Aguardar texto",
    titleShort: "Aguardar",
    dynamicTitle: "Aguardar por {{text}}",
    description:
      "Aguarde um texto específico aparecer na página. Use depois de navegar ou realizar uma ação que dispare atualizações assíncronas.",

    form: {
      label: "Aguardar texto",
      description: "Aguarde um texto específico aparecer na página",
      fields: {
        text: {
          label: "Texto",
          description: "Texto que deve aparecer na página",
          placeholder: "Insira o texto que você está esperando",
        },
        timeout: {
          label: "Tempo limite",
          description:
            "Tempo máximo de espera em milissegundos. Use 0 para aplicar o tempo limite padrão.",
          placeholder: "Insira o tempo limite (ms)",
        },
        captureSnapshot: {
          label: "Gerar snapshot",
          description:
            "Ative para incluir o snapshot completo de acessibilidade na resposta. A opção vem desativada para manter a resposta curta.",
        },
      },
    },

    response: {
      success: "Espera concluída",
      result: "Resultado da espera",
      error: "Mensagem de erro",
      executionId: "ID para rastrear a execução",
    },

    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede durante a espera",
      },
      unauthorized: {
        title: "Autenticação necessária",
        description: "Você não tem permissão para usar esta operação de espera",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Não é permitido usar esta operação de espera",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor durante a espera",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a espera",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a espera",
      },
    },

    success: {
      title: "Espera concluída",
      description: "O texto informado apareceu na página",
    },
    category: "Navegador",
    tags: {
      browserAutomation: "Automação do navegador",
      waitAutomation: "Automação de espera",
    },
  },
  title: "Ferramentas MCP do Chrome DevTools",
  description:
    "Automatize o navegador com o Chrome DevTools. Abra a página com new-page, gere um snapshot com take-snapshot, interaja com click ou fill e confira o resultado.",
  category: "Navegador",
  summary:
    "Use as ferramentas do Chrome DevTools Protocol via MCP para automatizar o navegador",
  "sign-in": {
    title: "Entrar em um site",
    titleShort: "Entrar em um site",
    description:
      "Abre a página de login de um site em uma janela do navegador compartilhado, para que uma pessoa possa entrar. Chame de novo com o mesmo endereço para saber se o login foi feito.",
    form: {
      url: {
        label: "Página de login",
        description: "Endereço da página de login",
        placeholder: "https://github.com/login",
      },
    },
  },

  tags: {
    browserAutomation: "Automação do navegador",
    chromeDevTools: "Chrome DevTools",
    mcpTools: "Ferramentas MCP",
    webDebugging: "Depuração web",
    performanceAnalysis: "Análise de desempenho",
    inputAutomation: "Automação de entrada",
    captureAutomation: "Automação de capturas",
    debugging: "Depuração",
    dialogAutomation: "Automação de caixas de diálogo",
    navigationAutomation: "Automação de navegação",
    networkAnalysis: "Análise de rede",
    performanceAutomation: "Automação de desempenho",
    scriptExecution: "Execução de scripts",
    viewportAutomation: "Automação da área visível",
    waitAutomation: "Automação de espera",
  },

  form: {
    label: "Execução de ferramentas do navegador",
    description:
      "Execute ferramentas MCP do Chrome DevTools para controlar e analisar o navegador",
    fields: {
      tool: {
        label: "Ferramenta",
        description:
          "Selecione a ferramenta MCP do Chrome DevTools que você quer executar",
        placeholder: "Escolha uma ferramenta…",
      },
      arguments: {
        label: "Argumentos",
        description:
          "Argumentos em JSON para a ferramenta selecionada (opcional)",
        placeholder: '{"url": "https://example.com"}',
      },
    },
  },

  tool: {
    // Input automation tools (8)
    click: "Clicar no elemento",
    drag: "Arrastar elemento",
    fill: "Preencher campo",
    fillForm: "Preencher formulário",
    handleDialog: "Responder à caixa de diálogo",
    hover: "Passar o mouse sobre o elemento",
    pressKey: "Pressionar tecla",
    uploadFile: "Enviar arquivo",

    // Navigation automation tools (6)
    closePage: "Fechar página",
    listPages: "Listar páginas",
    navigatePage: "Navegar na página",
    newPage: "Nova página",
    selectPage: "Selecionar página",
    waitFor: "Aguardar texto",

    // Emulation tools (2)
    emulate: "Emular dispositivo",
    resizePage: "Redimensionar página",

    // Performance tools (3)
    performanceAnalyzeInsight: "Analisar diagnóstico de desempenho",
    performanceStartTrace: "Iniciar rastreamento de desempenho",
    performanceStopTrace: "Encerrar rastreamento de desempenho",

    // Network tools (2)
    getNetworkRequest: "Consultar requisição de rede",
    listNetworkRequests: "Listar requisições de rede",

    // Debugging tools (5)
    evaluateScript: "Executar script",
    getConsoleMessage: "Consultar mensagem do console",
    listConsoleMessages: "Listar mensagens do console",
    takeScreenshot: "Capturar tela",
    takeSnapshot: "Gerar snapshot",
  },

  status: {
    pending: "Pendente",
    running: "Em execução",
    completed: "Concluído",
    failed: "Falhou",
  },

  response: {
    success: "Ferramenta executada",
    result: "Resultado da execução",
    status: "Status atual da execução",
    statusItem: "Item de status",
    executionId: "ID para rastrear a execução",
  },

  examples: {
    requests: {
      navigate: {
        title: "Abrir URL",
        description: "Abra uma URL específica no navegador",
      },
      screenshot: {
        title: "Capturar tela",
        description: "Capture uma imagem da página atual",
      },
      click: {
        title: "Clicar no elemento",
        description: "Clique em um elemento específico",
      },
      performance: {
        title: "Iniciar rastreamento de desempenho",
        description: "Comece a gravar as métricas de desempenho",
      },
      script: {
        title: "Executar script",
        description: "Execute JavaScript no navegador",
      },
    },
    responses: {
      navigate: {
        title: "Resultado da navegação",
        description: "Resultado da navegação na página",
      },
      screenshot: {
        title: "Resultado da captura de tela",
        description: "Resultado da captura de tela",
      },
      click: {
        title: "Resultado do clique",
        description: "Resultado do clique no elemento",
      },
      performance: {
        title: "Rastreamento de desempenho iniciado",
        description: "A gravação das métricas de desempenho começou",
      },
      script: {
        title: "Resultado da execução do script",
        description: "Resultado da execução do JavaScript",
      },
    },
  },

  errors: {
    toolExecutionFailed: {
      title: "Erro ao executar a ferramenta",
      description: "Não foi possível executar a ferramenta selecionada",
    },
    invalidArguments: {
      title: "Argumentos inválidos",
      description:
        "Os argumentos informados são inválidos para esta ferramenta",
    },
    browserNotAvailable: {
      title: "Navegador indisponível",
      description: "A instância do Chrome está indisponível",
    },
    toolNotFound: {
      title: "Ferramenta não encontrada",
      description: "A ferramenta solicitada está indisponível",
    },
    validation: {
      title: "Erro de validação",
      description: "Confira os dados e tente de novo",
      toolRequired: "Selecione uma ferramenta",
      argumentsInvalid: "Os argumentos precisam estar em JSON válido",
    },
    network: {
      title: "Erro de rede",
      description: "Ocorreu um erro de rede ao executar a ferramenta",
    },
    unauthorized: {
      title: "Autenticação necessária",
      description:
        "Você não tem permissão para executar ferramentas do navegador",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Não é permitido executar ferramentas do navegador",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não encontramos a ferramenta solicitada",
    },
    serverError: {
      title: "Erro no servidor",
      description:
        "Ocorreu um erro interno no servidor ao executar a ferramenta",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro desconhecido ao executar a ferramenta",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você pode perder as alterações que ainda não salvou",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito ao executar a ferramenta",
    },
  },

  success: {
    title: "Ferramenta executada",
    description: "A execução da ferramenta do navegador foi concluída",
  },

  shared: {
    addItem: "Adicionar item",
    removeItem: "Remover último item",
    back: "Voltar",
    instanceId: {
      label: "ID da sessão",
      description:
        "ID da sessão do navegador. Cada ID tem sua própria aba isolada. Deixe em branco para usar a sessão padrão.",
      placeholder: "Por exemplo, my-session-1",
    },
  },

  repository: {
    chrome: {
      notInstalled:
        "Este servidor não tem Chrome nem Chromium instalado, então as ferramentas de navegador não rodam aqui. Use-as numa instância com navegador.",
      unreadableLogins:
        "O navegador não foi iniciado porque apagaria logins salvos que não consegue ler. Eles foram salvos com o cofre de chaves da área de trabalho. Defina CHROME_PASSWORD_STORE com esse cofre (kwallet6 ou gnome-libsecret) e entre na área de trabalho. Ou mova a pasta do perfil e entre nos sites de novo.",
    },
    guest: {
      inUse:
        "A janela anônima não foi limpa porque outros estão trabalhando nela: {{tabs}}. Espere até terminarem ou retire fresh e use a sessão como está (incognito=true).",
      agentTab:
        "{{url}} (agente {{agent}}, aberta desde {{since}}, último uso {{lastUse}})",
      personTab: "{{url}} (aberta por uma pessoa)",
      notCleared:
        "O navegador não limpou a janela anônima. Tente de novo ou retire fresh e use a sessão como está (incognito=true).",
    },
    signIn: {
      signedIn: "Login feito. A página levou a: {{title}} ({{address}})",
      waiting:
        "Login ainda não feito. A página de login está aberta na janela do navegador: {{title}} ({{address}}). Chame de novo depois de entrar.",
      notLoaded: "A página de login não carregou: {{url}}",
      noDesktop:
        "Ninguém entrou na área de trabalho deste computador, então o navegador não consegue mostrar uma janela. Entre na área de trabalho e tente de novo.",
      inUse:
        "O navegador está rodando sem janela e precisa reiniciar para mostrar uma. Estas abas ainda estão abertas: {{tabs}}. Feche-as ou espere os agentes terminarem e tente de novo.",
    },
    execute: {
      start: "Iniciando a execução da ferramenta do navegador",
      success: "Ferramenta do navegador executada",
      error: "Erro ao executar a ferramenta do navegador",
    },
    mcp: {
      connect: {
        start: "Conectando ao servidor MCP do Chrome DevTools",
        success: "Conexão com o servidor MCP estabelecida",
        error: "Não foi possível conectar ao servidor MCP",
        failedToInitialize:
          "Não foi possível iniciar o servidor MCP do Chrome DevTools",
      },
      closePage: {
        noSession: "Nenhuma sessão ativa para fechar",
        switchedToPage: "Página fechada. A página {{pageId}} agora está ativa.",
        closedPage: "Página {{pageId}} fechada",
        pageNotInSession: "A página {{pageId}} não pertence a esta sessão",
      },
      tool: {
        call: {
          start: "Chamando a ferramenta MCP",
          success: "Chamada à ferramenta MCP concluída",
          error: "Erro ao chamar a ferramenta MCP",
          invalidJsonArguments: "Argumentos JSON inválidos",
          executionFailed: "Falha na execução da ferramenta ({{error}})",
          newPageFailed: "Não foi possível abrir uma nova página: {{error}}",
          timedOut:
            "{{toolName}} não recebeu resposta do navegador em {{seconds}} segundos. A próxima chamada refaz a conexão com o navegador. Veja se a página tem um script sem fim ou uma caixa de diálogo aberta.",
          toolExecutionFailed: "Não foi possível executar {{toolName}}",
        },
      },
    },
  },
};
