import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Ler arquivo",
    titleShort: "Ler arquivo",
    description:
      "Abra qualquer arquivo seu: notas, conversas, memórias, skills ou tarefas.",
    aiDescription:
      "Abra qualquer arquivo: suas notas, conversas, memórias, skills ou tarefas. Links de download: mostre sempre cada um como link markdown [nome do arquivo](url), nunca entre crases nem em bloco de código. O link funciona no navegador com a sessão do usuário (cookie), ao clicar ou numa nova aba; não serve para ferramentas fetch nem outras sessões.",
    dynamicTitle: "Ler {{path}}",
    status: {
      loading: "Lendo...",
      done: "Carregado",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Caminho",
        description:
          "Qual arquivo abrir. Use a raiz do seu idioma (ex.: /erinnerungen/ para DE, /wspomnienia/ para PL). Exemplo: /documents/notes/ideas.md. Sempre o caminho completo de um arquivo desde a raiz, nunca uma pasta (use cortex-list para pastas) nem só o nome do arquivo.",
      },
      startLine: {
        label: "Linha inicial",
        description: "Comece a leitura nesta linha. A primeira linha é a 1.",
      },
      startByte: {
        label: "Byte inicial",
        description:
          "Use o byte inicial indicado na página anterior para retomar a leitura no meio de uma linha.",
      },
      maxLines: {
        label: "Máximo de linhas",
        description:
          "Número máximo de linhas. Deixe em branco para ver um arquivo curto por inteiro.",
      },
      endLine: {
        label: "Linha final",
        description: "Ler até esta linha, inclusive. Use no lugar de maxLines.",
      },
      query: {
        label: "Buscar no arquivo",
        description:
          "Mostra só os trechos que combinam com este texto ou regex.",
      },
      download: {
        label: "Baixar",
        description: "Entrega o próprio arquivo em vez de exibi-lo",
      },
    },
    submitButton: {
      label: "Ler",
      loadingText: "Lendo...",
    },
    download: {
      label: "Baixar o arquivo",
    },
    missingDownload: {
      title: "Arquivo não encontrado",
      description: "Não existe nenhum arquivo em {{path}}.",
      filesHeading: "Arquivos em {{folder}}:",
      noFiles: "A pasta {{folder}} não tem arquivos.",
      openCortex: "Abrir o Cortex",
    },
    emptyFile: "Este arquivo está vazio.",
    query: {
      matched:
        'Só os trechos que combinam com "{{query}}", os melhores primeiro. Tire o query para ler o arquivo.',
      noMatch: 'Nada combina com "{{query}}". Este é o arquivo sem a busca.',
    },
    resolvedByName:
      "Não há arquivo em {{requested}}. O único arquivo com esse nome é {{path}}, mostrado aqui. Use este caminho completo daqui em diante.",
    partial: {
      tooLarge:
        "O arquivo é maior do que o que aparece aqui: este é só o começo. Leia as outras partes com um comando, por exemplo sed -n ou tail.",
      notText:
        "Este arquivo não é texto UTF-8: alguns caracteres aparecem errados. Não dá para editar aqui.",
    },
    response: {
      coverage: { content: "Lido nesta conversa" },
      path: { content: "Caminho" },
      content: { content: "Conteúdo" },
      size: { text: "Tamanho" },
      truncated: { text: "Truncado" },
      page: { content: "Limites da página", next: "Continuar lendo" },
      totalLines: { text: "Linhas" },
      readonly: { text: "Somente leitura" },
      pinned: { text: "Fixado" },
      pinFits: { text: "Cabe no prompt" },
      nodeType: { text: "Tipo" },
      updatedAt: { content: "Atualizado" },
      lastChange: { content: "Última alteração por" },
      link: { content: "Link para notas" },
      links: { content: "Arquivos vinculados" },
      usedIn: { content: "Usado em" },
      downloadUrl: { content: "Link para baixar" },
      note: { content: "Observação" },
    },
    archive: {
      missingFile: "NAO-INCLUIDOS.txt",
      missing:
        "Não foi possível ler estes arquivos, por isso eles não estão neste zip:",
    },
    errors: {
      endBeforeStart:
        "endLine {{endLine}} vem antes de startLine {{startLine}}. Envie um endLine igual ou posterior a startLine, ou use maxLines.",
      isDirectory:
        "{{path}} é uma pasta. Liste os arquivos dela com cortex-list e depois leia um deles.",
      pathEncoding:
        "Copie o caminho do arquivo em cortex-list. Mantenha os espaços e evite códigos de URL como %20.",
      isDirectoryNoList:
        "{{path}} é uma pasta. Leia um dos arquivos dela pelo caminho completo.",
      pathEncodingNoList:
        "Use o caminho do arquivo exatamente como está escrito: mantenha os espaços e tire códigos de URL como %20.",
      validation: {
        title: "Entrada inválida",
        description: "Confira o caminho",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível conectar ao servidor",
      },
      unauthorized: {
        title: "Não conectado",
        description: "Entre na sua conta primeiro",
      },
      forbidden: {
        title: "Sem acesso",
        description: "Você não pode ler este arquivo",
      },
      notFound: {
        title: "Não encontrado",
        description: "Nada neste caminho",
        noMatch:
          "Não há arquivo em {{path}} nem arquivo com o nome {{name}}. Chame cortex-list com o caminho {{folder}} para ver o que há lá e depois leia o caminho exato.",
        noMatchNoList:
          "Não há arquivo em {{path}} nem arquivo com o nome {{name}}. Peça o caminho exato ou uma cópia do arquivo.",
        nearbyFiles:
          "Não há arquivo em {{path}}. Arquivos existentes em pastas próximas. Se algum for o que você procura, leia-o usando o caminho exato:\n{{files}}",
        candidates:
          "Não há arquivo em {{path}}. Arquivos com o nome {{name}}: {{candidates}}. Leia de novo com o caminho completo do arquivo certo.",
      },
      server: { title: "Erro no servidor", description: "Algo falhou" },
      unknown: { title: "Erro", description: "Algo deu errado" },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte primeiro",
      },
      conflict: { title: "Conflito", description: "Versão incompatível" },
    },
    success: {
      title: "Pronto",
      description: "Arquivo carregado",
    },
  },
};
