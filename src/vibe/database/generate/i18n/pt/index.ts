import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Operações do banco de dados",
  tag: "migração",
  post: {
    title: "Gerar migrações",
    titleShort: "Gerar migrações",
    description:
      "Gere arquivos de migração do Drizzle a partir de mudanças no esquema",
    form: {
      title: "Configuração da geração",
      description: "Defina as opções para gerar migrações",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      network: {
        title: "Falha na geração",
        description: "O comando drizzle-kit generate falhou",
        detail: "O comando drizzle-kit generate falhou: {{error}}",
        exitCode:
          "O comando drizzle-kit generate terminou com o código {{code}}",
      },
      unauthorized: {
        title: "Acesso não autorizado",
        description: "É preciso se autenticar",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Permissões insuficientes",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recursos não encontrados",
      },
      server: {
        title: "Erro no servidor",
        description: "Erro interno do servidor",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      conflict: { title: "Conflito", description: "Conflito detectado" },
    },
    success: {
      title: "Geração concluída",
      description: "Arquivos de migração gerados",
    },
  },
  fields: {
    success: { title: "Status da geração" },
    output: { title: "Saída" },
    duration: { title: "Duração (ms)" },
  },
};
