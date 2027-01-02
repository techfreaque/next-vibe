import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Informações",
  get: {
    title: "Extrair conteúdo de uma URL",
    titleShort: "Ler URL",
    description:
      "Leia uma página da web como texto simples ou salve um arquivo da internet nos seus documentos.",
    aiDescription:
      "Leia o conteúdo em Markdown ou baixe o arquivo original via GET de um endereço HTTP ou HTTPS conhecido (não aceita method, headers nem body). Para encontrar uma página, use primeiro web-search e informe aqui a URL do resultado. O filtro opcional se aplica ao conteúdo da página escolhida. Depois de entrar na sua conta, você pode baixar um arquivo de dados (CSV, JSON, GeoJSON, XLSX, ZIP, PDF, até 50 MB). Passe saveTo com um caminho do Cortex como /documents/data/ (mantém o nome do arquivo) ou /documents/data/shops.csv: o arquivo original é salvo sem alterações. Links de download: mostre sempre cada um como link markdown [nome do arquivo](url), nunca entre crases nem em bloco de código. O link funciona no navegador com a sessão do usuário (cookie), ao clicar ou numa nova aba; não serve para ferramentas fetch nem outras sessões.",
    form: {
      title: "Parâmetros de consulta da URL",
      description: "Informe a URL da qual você quer extrair o conteúdo",
    },
    fields: {
      url: {
        title: "URL",
        description:
          "A URL completa, começando com http:// ou https://. O link de um arquivo deste chat começa com /api/: copie exatamente como aparece, sem acrescentar domínio. Endereços privados e locais (como localhost ou IPs de rede local) não estão disponíveis. Para realizar uma ação neste aplicativo, encontre a ferramenta adequada com tool-help.",
        placeholder: "https://example.com",
      },
      query: {
        title: "Filtro da página (opcional)",
        description:
          "Aplica uma expressão regular depois de buscar url (exige url; para pesquisar na web sem um URL, use web-search). Retorna só os parágrafos que correspondem ao padrão, em ordem de número de ocorrências, até o limite de caracteres. Deixe em branco para obter a página inteira. Se ela for grande, a ferramenta corta o trecho do meio. Aceita qualquer regex de JavaScript, como 'authentication', '(login|signup)' e 'class\\s+\\w+'. Se a expressão for inválida, a ferramenta busca o texto literal.",
        placeholder: "authentication",
      },
      saveTo: {
        title: "Salvar como arquivo (opcional)",
        description:
          "Caminho do Cortex onde salvar o arquivo original em vez de lê-lo como texto, ex.: /documents/data/ ou /documents/data/shops.csv. Até 50 MB. Entre na sua conta para salvar arquivos. Para ler uma página sem entrar, deixe saveTo em branco.",
        placeholder: "/documents/data/",
      },
    },
    saveTo: {
      saved: "{{path}} salvo ({{size}} bytes, {{mimeType}}).",
      savedToChat: "Arquivo salvo ({{size}} bytes, {{mimeType}}): {{url}}.",
      processHint: "Processe-o com {{processor}}.",
      processUrlHint: "Passe esta URL para {{processor}} em files.",
    },
    response: {
      message: {
        title: "Mensagem",
        description: "Mensagem sobre o resultado da consulta",
      },
      content: {
        title: "Conteúdo",
        description: "Conteúdo extraído em Markdown",
      },
      truncated: {
        title: "Truncado",
        description:
          "Indica se a ferramenta cortou o conteúdo por causa do tamanho",
      },
      truncatedNote: {
        title: "Detalhes do corte",
        description: "O que foi cortado e como obter mais conteúdo",
      },
      url: {
        title: "Ver original",
        description: "URL consultada",
      },
      statusCode: {
        title: "Código de status",
        description: "Código de status HTTP da resposta",
      },
      timeElapsed: {
        title: "Tempo decorrido (ms)",
        description: "Tempo que a consulta levou, em milissegundos",
      },
      savedPath: {
        title: "Salvo em",
        description: "Caminho do Cortex do arquivo salvo",
      },
      downloadUrl: {
        title: "Baixar arquivo",
        description: "Link para o arquivo salvo",
      },
      savedBytes: {
        title: "Tamanho (bytes)",
        description: "Tamanho do arquivo salvo",
      },
      savedMimeType: {
        title: "Tipo de arquivo",
        description: "Tipo de conteúdo do arquivo salvo",
      },
    },
    errors: {
      mediaTooLarge:
        "Este endereço é um arquivo ({{mimeType}}) de {{size}} MB, não uma página. Arquivos acima de {{limit}} MB não abrem aqui. Use um trecho mais curto ou uma versão menor.",
      saveTo: {
        needsAccount:
          "Para salvar arquivos é preciso uma conta gratuita. Cadastre-se e peça de novo.",
        notWritable:
          "Salve os arquivos em /documents/, por exemplo /documents/data/ ou /documents/data/shops.csv.",
        tooLargeMedia:
          "O ficheiro tem mais de {{limit}} MB, o máximo que se pode guardar aqui. Áudio e vídeo até {{mediaLimit}} MB não precisam de ser guardados: passa este link diretamente a {{tools}}.",
        tooLarge:
          "O arquivo tem mais de {{limit}} MB, o máximo que dá para salvar aqui. O mesmo endereço vai falhar de novo: use um recorte menor ou um link de download filtrado, ou baixe você mesmo o arquivo pelo endereço.",
        notPublic: "Só é possível baixar de endereços http(s) públicos.",
        robots:
          "O arquivo robots.txt do site bloqueia o download automático deste arquivo. Use uma fonte pública que permita o acesso automatizado ou anexe uma cópia que você tenha permissão para compartilhar.",
        httpStatus:
          "O site respondeu HTTP {{status}} para este arquivo. Confira o link ou use outra fonte.",
        empty:
          "O site retornou um arquivo vazio. Confira o link de download ou use outra fonte.",
        failed:
          "Não foi possível baixar o arquivo. Confira o link ou tente mais tarde.",
        storeFailed:
          "O arquivo foi baixado, mas não pôde ser salvo. Tente de novo.",
      },
      ownApiUrl:
        "Esta URL aponta para um endpoint da API deste aplicativo. Use {{tool}} para encontrar a ferramenta adequada à ação desejada e chame-a com os parâmetros indicados.",
      ownInstanceUrl:
        "Esta página é do próprio app e mostra dados da conta, então não dá para buscá-la como uma página web. Encontre a ferramenta adequada com {{tool}} (cortex-read para arquivos). As páginas públicas do app, como ajuda, documentação, preços e blog, podem ser lidas pela URL sem parâmetros.",
      privateCortexFile:
        "Este link abre um arquivo privado do Cortex. Para ler o arquivo, use {{tool}} com o caminho {{path}}.",
      privateStorageFile:
        "Neste link não há nenhum arquivo seu, então ele não pode ser baixado. Nunca monte nem adivinhe um link de arquivo: copie exatamente deste chat ou do resultado de uma ferramenta. Para um documento do Cortex, informe o caminho dele em {{reader}}.",
      privateStorageFileNoTools:
        "Neste link não há nenhum arquivo seu, então ele não pode ser baixado. Nunca monte nem adivinhe um link de arquivo. Trabalhe com o que o usuário compartilhou neste chat.",
      ownStorageFileUnreadable:
        "O arquivo está salvo, mas não foi possível lê-lo agora. Tente de novo em instantes.",
      privateThread:
        "Este link abre um chat. Use {{tool}} com o ID da conversa para ler as mensagens que sua conta pode acessar.",
      validation: {
        title: "Erro de validação",
        description: "Informe uma URL válida",
      },
      internal: {
        title: "Erro na consulta",
        description: "Ocorreu um erro ao consultar a URL",
        // Dedicated key: `title` doubles as the generic errorTypes label, so the
        // detail placeholder lives here instead of leaking into those labels.
        detail: "Erro na consulta: {{message}}",
      },
      hostedRestricted:
        "O serviço hospedado só abre páginas públicas. Se você tiver autorização, abra a página pelo navegador da [sua própria instância]({{url}}).",
      hostedBrowserHint:
        "Tente abrir a página pelo navegador da [sua própria instância]({{url}}).",
      robotsDisallowed:
        "O arquivo robots.txt deste site bloqueia o acesso automatizado a este URL. Use uma fonte pública que permita o acesso automatizado ou anexe uma cópia que você tenha permissão para compartilhar.",
      robotsUnavailable:
        "Não foi possível ler o arquivo robots.txt do site, então a página não foi solicitada. Tente novamente mais tarde ou escolha outra fonte pública.",
      robotsConnectionReset:
        "O site derrubou a conexão antes que o robots.txt pudesse ser lido, então a página não foi solicitada. É assim que alguns sites recusam leitores automáticos, e repetir o pedido dificilmente ajuda. Use outra fonte pública.",
      directFileOverReadCap:
        "Este endereço é um ficheiro com mais de {{limit}} MB, demasiado grande para ler como página. Voltar a lê-lo vai falhar da mesma forma: usa saveTo com um caminho Cortex para o descarregar (até {{saveLimit}} MB).",
      directUnsupportedContent:
        "Este URL retorna um arquivo que o leitor de páginas não consegue processar. Use saveTo com um caminho do Cortex para baixá-lo.",
      scraperUnavailable:
        "O serviço não conseguiu consultar esta página. Tente mais tarde ou use outra fonte.",
      target: {
        emptyBody:
          "Esta URL retornou uma resposta vazia. Use um link que abra diretamente a página que você quer ler.",
        noContent:
          "Este endereço não retornou conteúdo (HTTP 204). Use o link direto da página que você quer ler.",
        httpStatus:
          "O site retornou HTTP {{status}}. Use outra fonte ou tente novamente mais tarde.",
        network: {
          timeout:
            "A conexão com o site excedeu o tempo limite. Use outra fonte ou tente novamente mais tarde.",
          dns: "Nenhum site foi encontrado neste endereço. Não tente adivinhar outro: pesquise o site ou confira como o link foi escrito.",
          tls: "Não foi possível estabelecer uma conexão segura com o site. Confira a URL ou use outra fonte.",
          reset:
            "A conexão com o site foi interrompida. Use outra fonte ou tente novamente mais tarde.",
        },
        badRequest:
          "O site rejeitou a solicitação (HTTP 400). Confira o link e os parâmetros.",
        browserVerification:
          "O site bloqueia leitores automáticos com uma verificação, então esta página não pode ser lida. Repetir o pedido não vai ajudar. Use um resultado de busca ou outra fonte pública.",
        authenticationRequired:
          "O site exige login (HTTP 401). Repetir o pedido não vai ajudar. Use um link público, um resultado de busca ou outra fonte.",
        accessDenied:
          "O site negou o acesso (HTTP 403). Repetir o pedido não vai ajudar. Use um resultado de busca ou outra fonte pública.",
        notFound:
          "O site não tem nenhuma página neste endereço (HTTP 404). Não tente adivinhar outro: pesquise a página ou use um link dos resultados da busca.",
        methodNotAllowed:
          "O site rejeitou a solicitação GET (HTTP 405). Use um link que abra o conteúdo diretamente no navegador.",
      },
      notConfigured: {
        title:
          "A chave de API de {{label}} ainda não foi configurada. Adicione {{envKey}}=<your-key> ao arquivo .env. Obtenha a chave em {{url}}",
        description: "Configure {{label}} para consultar páginas da web",
      },
      timeout: {
        title: "Tempo limite de consulta excedido",
        description: "A consulta da URL excedeu o tempo limite",
        detail:
          "A consulta a {{url}} excedeu o tempo limite. A página pode estar lenta demais ou indisponível.",
      },
    },
    success: {
      title: "Consulta concluída",
      description: "O conteúdo da URL foi extraído",
      detail: "Consulta concluída para {{url}}",
      mediaFile:
        "Este endereço é um arquivo ({{mimeType}}), não uma página. Passe-o para {{tool}} para ver ou ouvir o conteúdo.",
    },
  },
  tags: {
    scraping: "Extração de conteúdo",
    web: "Web",
    content: "Conteúdo",
  },
  cleanup: {
    post: {
      title: "Limpar cache de URLs",
      titleShort: "Limpar cache de URLs",
      description: "Exclua os arquivos de cache de URLs com mais de 7 dias",
      container: {
        title: "Resultado da limpeza",
        description: "Resumo dos arquivos removidos do cache",
      },
      response: {
        deletedCount: "Arquivos excluídos",
        totalScanned: "Total de arquivos examinados",
        retentionDays: "Dias de retenção",
      },
      success: {
        title: "Cache limpo",
        description: "Os arquivos antigos do cache de URLs foram removidos",
      },
    },
    errors: {
      server: {
        title: "Erro na limpeza",
        description: "Ocorreu um erro ao limpar o cache de URLs",
      },
    },
    name: "Limpeza do cache de URLs",
    description:
      "Limpeza semanal dos arquivos antigos do cache de consultas a URLs",
  },
};
