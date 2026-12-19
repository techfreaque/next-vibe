import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    maintenance: "Manutenção",
  },
  post: {
    title: "Preencher índice de donos de arquivos",
    titleShort: "Índice de donos",
    description:
      "Percorre todos os arquivos guardados e registra a qual conta ou visitante cada um pertence. Assim, ao excluir uma conta, os arquivos dela são encontrados sem varrer todo o armazenamento. Um teste só conta os arquivos sem registro.",
    container: {
      title: "Índice de donos de arquivos",
      description: "Contar ou gravar os registros que faltam",
    },
    fields: {
      dryRun: {
        label: "Teste",
        description: "Contar arquivos sem registro de dono, sem gravar nada",
      },
    },
    response: {
      namespacesScanned: "Pastas percorridas",
      filesScanned: "Arquivos percorridos",
      ownedFiles: "Arquivos com dono",
      missingRows: "Registros faltando",
      rowsWritten: "Registros gravados",
      scanComplete: "Varredura completa",
      executionTimeMs: "Tempo de execução (ms)",
    },
    success: {
      title: "Índice preenchido",
      description: "Varredura do índice de donos concluída",
    },
  },
  errors: {
    failed: "Falha no índice de donos: {{error}}",
    server: {
      title: "Erro no índice",
      description: "Não foi possível preencher o índice de donos",
    },
  },
};
