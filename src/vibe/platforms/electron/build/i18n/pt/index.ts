import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Electron",
  tags: {
    electronBuild: "Build do Electron",
  },
  post: {
    title: "Compilar app Electron",
    titleShort: "Compilar Electron",
    description:
      "Compile main e preload com bun, execute vibe build e gere o pacote com electron-builder",
    form: {
      title: "Configurar build do Electron",
      description: "Defina os parâmetros do build do Electron",
    },
    response: {
      title: "Resposta",
      description: "Dados retornados pelo build",
    },
    fields: {
      viBuild: {
        title: "Executar vibe build",
        description:
          "Execute vibe build (Next.js e migrações) antes de gerar o pacote",
      },
      generate: {
        title: "Gerar endpoints",
        description: "Gere de novo o índice de endpoints antes do build",
      },
      target: {
        title: "Plataforma de destino",
        description: "Plataforma para a qual o pacote será gerado",
        options: {
          current: "Sistema operacional atual",
          linux: "Linux",
          mac: "macOS",
          win: "Windows",
          all: "Todas as plataformas",
        },
      },
      app: {
        title: "App",
        description:
          "Escolha qual app empacotar: o app para computador ou o instalador guiado",
        options: {
          desktop: "App para computador",
          installer: "Instalador",
        },
      },
      success: {
        title: "Sucesso",
      },
      output: {
        title: "Saída",
      },
      duration: {
        title: "Duração (ms)",
      },
      errors: {
        title: "Erros",
      },
    },
    errors: {
      unauthorized: {
        title: "Acesso não autorizado",
        description: "Autenticação obrigatória",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros da solicitação inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
        viBuildFailed: "Falha ao executar vibe build: {{error}}",
        compileFailed: "Falha na compilação do Electron: {{error}}",
        builderFailed: "Falha no electron-builder: {{error}}",
        buildFailed: "Falha no build do Electron: {{error}}",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de rede",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Houve um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "App Electron compilado",
    },
  },
};
