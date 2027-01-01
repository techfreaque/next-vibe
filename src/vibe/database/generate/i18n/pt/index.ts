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
        unanswered:
          'O drizzle-kit parou numa pergunta (coluna nova ou renomeada?) e não escreveu nada. Execute vibe dgen num terminal e responda. Uma coluna renomeada mantém o nome na base de dados: text("old_name").',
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
      conflict: {
        title: "Conflito",
        description: "Conflito detectado",
        versionBefore:
          "A migração está escrita, mas a versão anterior não funciona com ela:\n{{problems}}\nDurante uma implantação e depois de um retorno, as duas versões usam a mesma base de dados. Mantenha as colunas e chaves antigas e dê um valor padrão às novas colunas obrigatórias. Só remova algo quando nenhum servidor nem imagem guardada o usar, e diga isso no ficheiro: -- contract: <motivo>",
      },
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
