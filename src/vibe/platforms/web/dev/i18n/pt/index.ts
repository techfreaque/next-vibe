import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Gerenciamento de servidor",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Desenvolvimento",
    titleShort: "Servidor dev",
    description:
      "Inicia o servidor de desenvolvimento. Cada pasta tem um servidor Atlas e um Hermes por site: um novo início o substitui. A porta padrão é 3000 para o Atlas e 3002 para o Hermes. Se outra instância ou programa a usar, são 10 a mais: 3010, 3020.",
    form: {
      title: "Configuração de desenvolvimento",
      description: "Configure os parâmetros do ambiente de desenvolvimento",
    },
    response: {
      title: "Resposta",
      description: "Dados de resposta do ambiente de desenvolvimento",
    },
    fields: {
      debug: {
        title: "Modo de depuração",
        description: "Ativa o modo de depuração com saída detalhada",
      },
      skipDbSetup: {
        title: "Pular configuração do BD",
        description:
          "Pula a configuração do banco e não abre as conexões com instâncias",
      },
      skipNextCommand: {
        title: "Pular comando Next",
        description: "Pula a execução do servidor de desenvolvimento Next.js",
      },
      skipDbReset: {
        title: "Pular redefinição do BD",
        description: "Pula a operação de redefinição do banco de dados",
      },

      port: {
        title: "Porta",
        description:
          "Porta deste início. Se estiver ocupada, o servidor usa uma 10 acima.",
      },
      skipGeneratorWatcher: {
        title: "Pular observador de geradores",
        description: "Pula o observador automático de geração de código",
      },
      watch: {
        title: "Observar arquivos-fonte",
        description:
          "Recarrega arquivos-fonte alterados. Defina false para uma instância que serve ferramentas a partir de uma árvore que outros agentes editam; mudanças no código valem após reiniciar.",
      },
      generatorWatcherInterval: {
        title: "Intervalo do gerador",
        description: "Intervalo do observador de geradores em milissegundos",
      },
      skipTaskRunner: {
        title: "Pular executor de tarefas",
        description:
          "Sem tarefas agendadas (as conexões com instâncias abrem mesmo assim: skipDbSetup)",
      },
      skipMigrations: {
        title: "Pular migrações",
        description: "Pula as migrações do banco de dados",
      },
      skipMigrationGeneration: {
        title: "Pular geração de migrações",
        description: "Pula a geração automática de migrações",
      },
      skipSeeding: {
        title: "Pular população inicial",
        description: "Pula o preenchimento inicial do banco de dados",
      },
      framework: {
        title: "Framework",
        description: "Framework ou empacotador de frontend utilizado",
      },
      profile: {
        title: "Perfil de desempenho",
        description:
          "Ativa o profiling: define NEXT_TURBOPACK_TRACING=1 (arquivo de trace em .next/dev/trace-turbopack) e NEXT_CPU_PROF=1 (grava .cpuprofile ao encerrar)",
      },
      success: {
        title: "Sucesso",
      },
      output: {
        title: "Saída",
      },
      duration: {
        title: "Duração",
      },
      serverUrl: {
        title: "URL do servidor",
      },
      databaseStatus: {
        title: "Status do banco de dados",
      },
      processes: {
        title: "Processos",
      },
      errors: {
        title: "Erros",
      },
    },
    errors: {
      unauthorized: {
        title: "Login necessário",
        description: "Autenticação necessária",
      },
      validation: {
        title: "Erro de validação",
        description: "Parâmetros de requisição inválidos",
      },
      server: {
        title: "Erro no servidor",
        description: "Ocorreu um erro interno no servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      network: {
        title: "Erro de conexão",
        description: "Ocorreu um erro de rede",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissão negada",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      conflict: {
        title: "Conflito",
        description: "Ocorreu um conflito de dados",
      },
    },
    success: {
      title: "Sucesso",
      description: "Operação concluída com sucesso",
    },
  },
};
