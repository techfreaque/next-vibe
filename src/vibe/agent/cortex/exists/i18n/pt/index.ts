/* eslint-disable i18next/no-literal-string */
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { cortex: "Cortex" },
  post: {
    title: "Verificar arquivos do Cortex",
    description:
      "Confira quais arquivos você pode abrir pelos caminhos informados no Cortex.",
    paths: "Caminhos dos arquivos",
    submit: "Verificar arquivos",
    available: "Disponível",
    unavailable: "Arquivo indisponível",
    success: {
      title: "Verificação concluída",
      description: "O Cortex verificou todos os caminhos.",
    },
    errors: {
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
      },
      server: {
        title: "Erro no servidor",
        description: "Algo falhou",
      },
      unknown: {
        title: "Erro",
        description: "Algo deu errado",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte primeiro",
      },
      conflict: {
        title: "Conflito",
        description: "Versão incompatível",
      },
    },
  },
};
