import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Executar testes",
  titleShort: "Executar testes",
  description: "Execute a suíte de testes com configurações opcionais",
  category: "Testes",
  tag: "Teste",

  container: {
    title: "Configurar testes",
    description: "Defina os parâmetros de execução dos testes",
  },

  fields: {
    path: {
      label: "Caminho dos testes",
      description: "Caminho para o arquivo ou a pasta de testes",
      placeholder: "src/",
    },
    verbose: {
      label: "Saída detalhada",
      description: "Mostre a saída detalhada dos testes",
    },
    watch: {
      label: "Monitorar arquivos",
      description: "Execute os testes de novo quando os arquivos mudarem",
    },
    coverage: {
      label: "Relatório de cobertura",
      description: "Gere um relatório de cobertura dos testes",
    },
  },

  response: {
    success: "Status da execução dos testes",
    output: "Saída e resultados dos testes",
    duration: "Duração da execução dos testes (ms)",
  },

  errors: {
    validation: {
      title: "Erro de validação",
      description: "Parâmetros de configuração dos testes inválidos",
    },
    internal: {
      title: "Erro interno",
      description: "Um erro interno interrompeu os testes",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Você não tem permissão para executar os testes",
    },
    forbidden: {
      title: "Acesso negado",
      description: "A execução de testes está bloqueada",
    },
    notFound: {
      title: "Não encontrado",
      description: "Arquivos ou pasta de testes não encontrados",
    },
    server: {
      title: "Erro no servidor",
      description: "Erro no servidor durante a execução dos testes",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    unsaved: {
      title: "Alterações não salvas",
      description: "Há alterações pendentes que podem afetar os testes",
    },
    conflict: {
      title: "Conflito",
      description: "Conflito na execução dos testes",
    },
    executionFailed:
      "Falha na execução dos testes após {{duration}} ms: {{detail}}\n{{output}}",
    // The EN wording of `streamingUnsupported` is load-bearing: test-endpoint.ts
    // probes response messages for "Streaming responses are not supported" to tell
    // test-infrastructure failures from real endpoint errors. Keep that substring.
    streamingUnsupported: "Os testes não aceitam respostas por streaming",
    responseSchemaFailed:
      "A validação do esquema da resposta falhou para {{path}}: {{issues}}",
    requestFailed: "Falha na solicitação de teste: {{detail}}",
    browser: {
      serverNotRunning:
        "O servidor de desenvolvimento Atlas está parado. Inicie com vibe dev",
      openFailed: "Não foi possível abrir a página no navegador: {{detail}}",
      fillFailed:
        "Não foi possível preencher os campos do formulário: {{detail}}",
      submitFailed: "Não foi possível clicar no botão de envio: {{detail}}",
      evaluateFailed: "Falha ao avaliar o script na página: {{detail}}",
      resultTimeout: "Nenhum resultado da mutação em {{timeoutMs}} ms",
      parseFailed:
        "Não foi possível interpretar como JSON a resposta em cache: {{raw}}",
      cacheEmpty: "O cache de mutações está vazio. A resposta não chegou",
      requestFailed: "Falha no teste pelo navegador: {{detail}}",
    },
  },

  success: {
    title: "Testes concluídos",
    description: "Execução dos testes concluída",
  },
};
