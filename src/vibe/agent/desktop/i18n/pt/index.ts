/**
 * Traduções da API de área de trabalho (português do Brasil)
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "take-screenshot": {
    title: "Fazer captura da área de trabalho",
    titleShort: "Captura de tela",
    dynamicTitle: "Captura de tela: {{target}}",
    description: "Capture a área de trabalho ou uma região da tela",
    form: {
      label: "Capturar tela",
      capturing: "Capturando…",
      refresh: "Capturar de novo",
      description: "Capture toda a área de trabalho ou uma região específica",
      fields: {
        outputPath: {
          label: "Caminho de saída",
          description:
            "Caminho absoluto para salvar a captura. Deixe em branco para retornar a imagem em base64 na resposta.",
          placeholder: "/tmp/screenshot.png",
        },
        screen: {
          label: "Índice da tela",
          description:
            "Índice da tela ou do monitor (0 = principal). Prefira usar monitorName.",
          placeholder: "0",
        },
        monitorName: {
          label: "Nome do monitor",
          description:
            "Nome da saída do monitor (por exemplo, DP-1 ou HDMI-1). Execute list-monitors primeiro para ver os nomes disponíveis.",
          placeholder: "DP-1",
        },
        maxWidth: {
          label: "Largura máxima",
          description:
            "Reduz a captura para esta largura se ela for maior. Útil para a IA, já que capturas de 4 monitores geram imagens muito grandes.",
          placeholder: "1920",
        },
      },
    },
    response: {
      success: "Captura de tela concluída",
      imagePath: "Caminho onde a captura de tela foi salva",
      imageData: "Dados PNG da captura, codificados em base64",
      imageUrl: "URL para acessar a captura",
      width: "Largura da captura em pixels",
      height: "Altura da captura em pixels",
      monitorName: "Monitor capturado",
      originalWidth: "Largura original antes da redução",
      originalHeight: "Altura original antes da redução",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou durante a captura de tela",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para capturar a área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A captura da área de trabalho está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor durante a captura de tela",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a captura de tela",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a captura de tela",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Tela capturada",
      description: "A área de trabalho foi capturada",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      captureAutomation: "Automação de captura de tela",
    },
  },
  "get-accessibility-tree": {
    title: "Consultar árvore de acessibilidade",
    titleShort: "Árvore de acessibilidade",
    dynamicTitle: "Acessibilidade: {{app}}",
    description:
      "Consulte a árvore de acessibilidade da janela em foco ou de um aplicativo específico",
    form: {
      label: "Consultar árvore de acessibilidade",
      description:
        "Consulte a árvore de acessibilidade do AT-SPI para inspecionar a interface da área de trabalho",
      fields: {
        appName: {
          label: "Nome do aplicativo",
          description:
            "Nome do processo ou título da janela. Deixe em branco para usar a janela em foco.",
          placeholder: "firefox",
        },
        maxDepth: {
          label: "Profundidade máxima",
          description:
            "Número máximo de níveis a percorrer na árvore (padrão: 5)",
          placeholder: "5",
        },
        includeActions: {
          label: "Incluir ações",
          description:
            "Mostra as ações disponíveis em cada nó (clicar, pressionar, ativar...). A resposta fica mais detalhada e mais longa.",
          placeholder: "false",
        },
      },
    },
    response: {
      success: "Árvore de acessibilidade carregada",
      tree: "Árvore de acessibilidade em texto estruturado",
      nodeCount: "Total de nós percorridos",
      truncated:
        "Indica se o tempo da consulta se esgotou e se o resultado pode estar incompleto",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "A conexão com a rede falhou ao carregar a árvore de acessibilidade",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para acessar a árvore de acessibilidade",
      },
      forbidden: {
        title: "Sem permissão",
        description: "O acesso à árvore de acessibilidade está bloqueado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o aplicativo ou a janela indicada",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao carregar a árvore de acessibilidade",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao carregar a árvore de acessibilidade",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description:
          "Ocorreu um conflito ao carregar a árvore de acessibilidade",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Árvore de acessibilidade carregada",
      description: "A árvore de acessibilidade está disponível",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      accessibilityAutomation: "Automação de acessibilidade",
    },
  },
  "list-monitors": {
    title: "Listar monitores",
    titleShort: "Monitores",
    description:
      "Liste todos os monitores conectados com resolução, posição e índice",
    form: {
      label: "Listar monitores",
      description:
        "Veja todas as telas conectadas. Use o nome do monitor para escolher a tela que quer capturar.",
      fields: {},
    },
    response: {
      success: "Lista de monitores carregada",
      monitors: "Lista de monitores conectados",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao listar os monitores",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para listar monitores",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A listagem de monitores está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao listar os monitores",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao listar os monitores",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao listar os monitores",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Seu sistema operacional não permite listar os monitores com este recurso",
      },
    },
    success: {
      title: "Monitores listados",
      description: "Todos os monitores conectados aparecem na lista",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      captureAutomation: "Automação de captura de tela",
    },
  },
  click: {
    title: "Clicar",
    titleShort: "Clicar",
    dynamicTitle: "Clique: {{x}},{{y}}",
    description: "Mova o mouse para coordenadas absolutas e clique",
    form: {
      label: "Clicar",
      description: "Mova o mouse para as coordenadas indicadas e clique",
      fields: {
        x: {
          label: "Coordenada X",
          description:
            "Coordenada horizontal da tela em pixels, a partir da borda esquerda",
          placeholder: "100",
        },
        y: {
          label: "Coordenada Y",
          description:
            "Coordenada vertical da tela em pixels, a partir da borda superior",
          placeholder: "200",
        },
        button: {
          label: "Botão do mouse",
          description: "Botão do mouse a clicar (esquerdo, central ou direito)",
          placeholder: "left",
          options: {
            left: "Esquerdo",
            middle: "Central",
            right: "Direito",
          },
        },
        doubleClick: {
          label: "Clique duplo",
          description: "Dê dois cliques em vez de um",
          placeholder: "false",
        },
      },
    },
    response: {
      success: "Clique executado",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao executar o clique",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para clicar na área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "Os cliques na área de trabalho estão bloqueados",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao executar o clique",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao executar o clique",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao executar o clique",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Clique executado",
      description: "O clique do mouse foi executado",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      inputAutomation: "Automação de entrada",
    },
  },
  "type-text": {
    title: "Digitar texto",
    titleShort: "Digitar texto",
    dynamicTitle: "Digitar: {{text}}",
    description: "Simule a digitação de texto na janela em foco",
    form: {
      label: "Digitar texto",
      description: "Envie as teclas que formam o texto para a janela em foco",
      fields: {
        text: {
          label: "Texto",
          description: "Texto a digitar na janela em foco",
          placeholder: "Olá, mundo!",
        },
        delay: {
          label: "Intervalo (ms)",
          description: "Intervalo entre teclas em milissegundos (padrão: 12)",
          placeholder: "12",
        },
        windowId: {
          label: "ID da janela",
          description:
            "Coloque em foco a janela com este UUID antes de digitar (consulte list-windows)",
          placeholder: "{uuid}",
        },
        windowTitle: {
          label: "Título da janela",
          description:
            "Coloque em foco a janela que contém este título antes de digitar",
          placeholder: "Kate",
        },
      },
    },
    response: {
      success: "Texto digitado",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao digitar o texto",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para digitar na área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A digitação na área de trabalho está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao digitar o texto",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao digitar o texto",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao digitar o texto",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Texto digitado",
      description: "A digitação do texto foi concluída",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      inputAutomation: "Automação de entrada",
    },
  },
  "press-key": {
    title: "Pressionar tecla",
    titleShort: "Pressionar tecla",
    dynamicTitle: "Tecla: {{key}}",
    description: "Pressione uma tecla ou combinação de teclas com xdotool",
    form: {
      label: "Pressionar tecla",
      description:
        "Envie à área de trabalho um evento de tecla com a sintaxe do xdotool",
      fields: {
        key: {
          label: "Tecla",
          description:
            "Nome ou combinação de teclas na sintaxe do xdotool (por exemplo, Return, ctrl+c, alt+F4)",
          placeholder: "Return",
        },
        repeat: {
          label: "Número de repetições",
          description: "Quantas vezes pressionar a tecla (padrão: 1)",
          placeholder: "1",
        },
        delay: {
          label: "Intervalo (ms)",
          description:
            "Intervalo entre repetições em milissegundos (padrão: 0)",
          placeholder: "0",
        },
        windowId: {
          label: "ID da janela",
          description:
            "Coloque em foco a janela com este UUID antes de pressionar a tecla",
          placeholder: "{uuid}",
        },
        windowTitle: {
          label: "Título da janela",
          description:
            "Coloque em foco a janela que contém este título antes de pressionar a tecla",
          placeholder: "Kate",
        },
      },
    },
    response: {
      success: "Tecla pressionada",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao pressionar a tecla",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para pressionar teclas na área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "O uso de teclas na área de trabalho está bloqueado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao pressionar a tecla",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao pressionar a tecla",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao pressionar a tecla",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Tecla pressionada",
      description: "O comando de teclado foi executado",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      inputAutomation: "Automação de entrada",
    },
  },
  "move-mouse": {
    title: "Mover mouse",
    titleShort: "Mover mouse",
    dynamicTitle: "Mover: {{x}},{{y}}",
    description: "Mova o cursor do mouse para coordenadas absolutas da tela",
    form: {
      label: "Mover mouse",
      description: "Mova o cursor do mouse para a posição indicada na tela",
      fields: {
        x: {
          label: "Coordenada X",
          description:
            "Coordenada horizontal da tela em pixels, a partir da borda esquerda",
          placeholder: "100",
        },
        y: {
          label: "Coordenada Y",
          description:
            "Coordenada vertical da tela em pixels, a partir da borda superior",
          placeholder: "200",
        },
      },
    },
    response: {
      success: "Cursor movido",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao mover o mouse",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para mover o mouse na área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "O movimento do mouse na área de trabalho está bloqueado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao mover o mouse",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao mover o mouse",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao mover o mouse",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Cursor movido",
      description: "O cursor do mouse foi movido",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      inputAutomation: "Automação de entrada",
    },
  },
  scroll: {
    title: "Rolar",
    titleShort: "Rolar",
    dynamicTitle: "Rolagem: {{direction}}",
    description: "Role na posição atual do mouse ou nas coordenadas indicadas",
    form: {
      label: "Rolar",
      description:
        "Role para cima, para baixo, para a esquerda ou para a direita na posição indicada",
      fields: {
        x: {
          label: "Coordenada X",
          description:
            "Posição horizontal para rolar. Deixe em branco para usar a posição atual.",
          placeholder: "100",
        },
        y: {
          label: "Coordenada Y",
          description:
            "Posição vertical para rolar. Deixe em branco para usar a posição atual.",
          placeholder: "200",
        },
        direction: {
          label: "Direção",
          description: "Direção da rolagem",
          placeholder: "down",
          options: {
            up: "Para cima",
            down: "Para baixo",
            left: "Esquerdo",
            right: "Direito",
          },
        },
        amount: {
          label: "Magnitude",
          description: "Número de passos da rolagem (padrão: 3)",
          placeholder: "3",
        },
      },
    },
    response: {
      success: "Rolagem executada",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou durante a rolagem",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para rolar na área de trabalho",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A rolagem na área de trabalho está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos o recurso solicitado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor durante a rolagem",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido durante a rolagem",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito durante a rolagem",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Rolagem executada",
      description: "O comando de rolagem foi executado",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      inputAutomation: "Automação de entrada",
    },
  },
  "get-focused-window": {
    title: "Consultar janela em foco",
    titleShort: "Janela em foco",
    description: "Consulte os dados da janela que está em foco",
    form: {
      label: "Consultar janela em foco",
      description: "Consulte o ID, o título e o PID da janela ativa",
      fields: {},
    },
    response: {
      success: "Dados da janela em foco carregados",
      windowId: "ID da janela em foco no X11",
      windowTitle: "Título da janela em foco",
      pid: "ID do processo da janela em foco",
      width: "Largura da janela em pixels",
      height: "Altura da janela em pixels",
      monitor: "Índice do monitor onde a janela está",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description:
          "A conexão com a rede falhou ao consultar a janela em foco",
      },
      unauthorized: {
        title: "Acesso restrito",
        description:
          "Você não tem autorização para consultar os dados da janela",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A consulta dos dados da janela está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma janela está em foco",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao consultar a janela em foco",
      },
      unknown: {
        title: "Erro desconhecido",
        description:
          "Ocorreu um erro desconhecido ao consultar a janela em foco",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao consultar a janela em foco",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Janela em foco encontrada",
      description: "Os dados da janela em foco estão disponíveis",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      windowManagement: "Gerenciamento de janelas",
    },
  },
  "list-windows": {
    title: "Listar janelas",
    titleShort: "Listar janelas",
    description: "Liste todas as janelas abertas na área de trabalho",
    form: {
      label: "Listar janelas",
      description:
        "Consulte os IDs, títulos e posições de todas as janelas abertas",
      fields: {},
    },
    response: {
      success: "Lista de janelas carregada",
      windows: "Lista de janelas abertas",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira os dados e tente de novo",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao listar as janelas",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para listar as janelas",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A listagem de janelas está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nenhuma janela encontrada",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao listar as janelas",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao listar as janelas",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao listar as janelas",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Janelas listadas",
      description: "A lista de janelas está disponível",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      windowManagement: "Gerenciamento de janelas",
    },
  },
  "focus-window": {
    title: "Colocar janela em foco",
    titleShort: "Colocar janela em foco",
    dynamicTitle: "Colocar em foco: {{target}}",
    description: "Traga uma janela para a frente e coloque-a em foco",
    form: {
      label: "Colocar janela em foco",
      description: "Coloque uma janela em foco pelo ID, PID ou título",
      fields: {
        windowId: {
          label: "ID da janela",
          description:
            "ID da janela no X11 (hexadecimal, por exemplo, 0x1234). Tem prioridade sobre as outras opções.",
          placeholder: "0x1234",
        },
        pid: {
          label: "ID do processo",
          description: "Coloque em foco a janela do processo com este ID",
          placeholder: "12345",
        },
        title: {
          label: "Título da janela",
          description:
            "Coloque em foco a janela cujo título contém este texto (diferencia maiúsculas de minúsculas)",
          placeholder: "Firefox",
        },
      },
    },
    response: {
      success: "Janela em foco",
      error: "Mensagem de erro",
      executionId: "ID para acompanhar a execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description:
          "Informe pelo menos um destes campos: windowId, pid ou title",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao colocar a janela em foco",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para colocar janelas em foco",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A troca de foco entre janelas está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a janela indicada",
      },
      serverError: {
        title: "Erro no servidor",
        description:
          "Ocorreu um erro interno no servidor ao colocar a janela em foco",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao colocar a janela em foco",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao colocar a janela em foco",
      },
      notImplemented: {
        title: "Não implementado",
        description:
          "Este recurso não está disponível no seu sistema operacional",
      },
    },
    success: {
      title: "Janela em foco",
      description: "A janela veio para a frente",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      windowManagement: "Gerenciamento de janelas",
    },
  },
  "move-window-to-monitor": {
    title: "Mover janela para outro monitor",
    titleShort: "Mover janela",
    dynamicTitle: "Mover: {{target}}",
    description: "Mova uma janela para o monitor que você escolher",
    form: {
      label: "Mover janela para outro monitor",
      description: "Mova uma janela para outro monitor pelo ID, PID ou título",
      fields: {
        windowId: {
          label: "ID da janela",
          description:
            "UUID interno da janela no KWin (consulte list-windows). Tem prioridade sobre pid e title.",
          placeholder: "{uuid}",
        },
        pid: {
          label: "ID do processo",
          description: "Mova a janela do processo com este ID",
          placeholder: "12345",
        },
        title: {
          label: "Título da janela",
          description:
            "Mova a janela cujo título contém este texto (sem diferenciar maiúsculas de minúsculas)",
          placeholder: "Firefox",
        },
        monitorName: {
          label: "Nome do monitor",
          description:
            "Nome do monitor de destino (por exemplo, DP-1 ou HDMI-A-1). Use list-monitors para ver os nomes disponíveis.",
          placeholder: "DP-1",
        },
        monitorIndex: {
          label: "Índice do monitor",
          description:
            "Índice do monitor de destino (a partir de 0). Use monitorName quando possível.",
          placeholder: "0",
        },
      },
    },
    response: {
      success: "Indica se a janela foi movida",
      movedTo: "Monitor para o qual a janela foi movida",
      windowTitle: "Título da janela movida",
      error: "Mensagem de erro se a operação falhar",
      executionId: "Identificador único desta execução",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description:
          "Informe pelo menos um identificador da janela e o monitor de destino",
      },
      network: {
        title: "Erro de rede",
        description: "A conexão com a rede falhou ao mover a janela",
      },
      unauthorized: {
        title: "Acesso restrito",
        description: "Você não tem autorização para mover janelas",
      },
      forbidden: {
        title: "Sem permissão",
        description: "A movimentação de janelas está bloqueada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Não encontramos a janela ou o monitor indicado",
      },
      serverError: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor ao mover a janela",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido ao mover a janela",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você pode perder as alterações que ainda não salvou",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito ao mover a janela",
      },
    },
    success: {
      title: "Janela movida",
      description: "A janela foi movida para o monitor escolhido",
    },
    category: "Área de trabalho",
    tags: {
      desktopAutomation: "Automação da área de trabalho",
      windowManagement: "Gerenciamento de janelas",
    },
  },

  title: "Ferramentas de automação da área de trabalho",
  description:
    "Controle a área de trabalho: capturas de tela, mouse, teclado e janelas",
  category: "Área de trabalho",
  summary:
    "Automação da área de trabalho no Linux (ydotool/KWin/pyatspi) e no Windows (PowerShell/UIAutomation)",
  tags: {
    desktopAutomation: "Automação da área de trabalho",
    inputAutomation: "Automação de entrada",
    windowManagement: "Gerenciamento de janelas",
    captureAutomation: "Automação de captura de tela",
    accessibilityAutomation: "Automação de acessibilidade",
  },

  tool: {
    takeScreenshot: "Capturar tela",
    getAccessibilityTree: "Consultar árvore de acessibilidade",
    listMonitors: "Listar monitores",
    click: "Clicar",
    typeText: "Digitar texto",
    pressKey: "Pressionar tecla",
    moveMouse: "Mover mouse",
    scroll: "Rolar",
    getFocusedWindow: "Consultar janela em foco",
    listWindows: "Listar janelas",
    focusWindow: "Colocar janela em foco",
    moveWindowToMonitor: "Mover janela para outro monitor",
  },

  widget: {
    refresh: "Atualizar",
    noWindows: "Nenhuma janela aberta",
    windowCount_one: "{{count}} janela",
    windowCount_other: "{{count}} janelas",
    actionFocus: "Colocar em foco",
    actionType: "Digitar",
    actionKey: "Tecla",
    actionMove: "Mover",
    actionA11y: "Acessibilidade",
    actionTypeText: "Digitar texto",
    actionPressKey: "Pressionar tecla",
    actionScreenshot: "Captura de tela",
    actionScreenshotOnMonitor: "Captura de tela: {{monitor}}",
    actionA11yTree: "Árvore de acessibilidade",
    actionAllWindows: "← Todas as janelas",
    actionAllMonitors: "Todos os monitores →",
    actionScreenshotLink: "Captura de tela →",
    actionMoveWindowHere: "Mover janela para cá",
    labelPrimary: "Principal",
    statusFocused: "Janela em foco",
    statusTyped: "Texto digitado",
    statusPressed: "Tecla pressionada",
    statusMoved: "Movido",
    statusScrolled: "Rolagem executada",
    statusMouseMoved: "Cursor movido",
    statusClickExecuted: "Clique executado",
    labelSaved: "Salvo em:",
    labelTruncated: "⚠ Resultado cortado",
    filterPlaceholder: "Filtrar nós…",
    titleTypeText: "Digitar texto",
    titlePressKey: "Pressionar tecla",
    titleClick: "Clicar",
    titleScroll: "Rolar",
    titleMoveMouse: "Mover mouse",
    titleMoveWindow: "Mover janela",
    titleA11yTree: "Árvore de acessibilidade",
    titleListWindows: "Janelas",
    titleListMonitors: "Monitores",
    titleGetFocusedWindow: "Janela em foco",
    titleFocusWindow: "Colocar janela em foco",
  },

  repository: {
    platformNotSupported:
      "Plataforma incompatível: {{platform}}. Use Linux ou Windows.",
    windowsNotSupported: "Suporte ao Windows em breve",
    macosNotSupported: "Suporte ao macOS em breve",
    commandFailed: "O comando falhou: {{error}}",
    toolNotFound:
      "Não encontramos a ferramenta obrigatória {{tool}}. Para instalar, execute {{installCmd}}",
    screenshotFailed: "Não foi possível capturar a tela",
    accessibilityFailed: "Não foi possível carregar a árvore de acessibilidade",
    accessibilityFailedWithError:
      "Não foi possível carregar a árvore de acessibilidade: {{error}}",
    focusWindowRequiresIdentifier:
      "Informe pelo menos um destes campos: windowId, pid ou title",
    missingDep:
      "Falta o pacote de sistema {{dep}}. O sistema deve ter aberto uma janela pedindo autorização. Autorize para instalar automaticamente.",
    scriptWriteFailed: "Não foi possível gravar o script: {{error}}",
    monitorNotFoundByName: 'Não encontramos o monitor "{{monitorName}}"',
    noMonitorsDetected: "Nenhum monitor detectado",
    invalidWindowHandle:
      'windowId inválido: "{{handle}}" não é um identificador numérico válido de janela',
    screenIndexOutOfRange: "Índice de tela {{screen}} fora do intervalo",
    unknownKeyName: "Nome de tecla desconhecido: {{key}}",
    focusedWindowParseFailed:
      "Não foi possível interpretar os dados retornados pela consulta da janela em foco",
    couldNotListWindows: "Não foi possível listar as janelas",
    noWindowWithPid: "Nenhuma janela com o PID {{pid}}",
    noWindowWithTitle: 'Nenhuma janela com "{{title}}" no título',
    provideMonitorNameOrIndex: "Informe monitorName ou monitorIndex",
    monitorNotFound: "Monitor não encontrado: {{monitor}}",
    noActiveWindow: "Nenhuma janela ativa",
    kwinNoOutput: "O script do KWin não retornou resultados",
    kwinNoWindowData: "A saída do script do KWin não contém dados de janela",
    windowMoveNoEffect: "A janela não chegou ao monitor {{monitor}}",
  },
};
