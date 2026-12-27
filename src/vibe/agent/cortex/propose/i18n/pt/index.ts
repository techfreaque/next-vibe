import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Propor alterações",
    titleShort: "Proposta",
    description:
      "Mostra ao usuário quais arquivos você quer alterar, mover ou excluir, antes de fazer isso. Necessário para excluir ou mover arquivos que o usuário não citou, ou para alterar mais de cinco deles. Depois da confirmação, faça as alterações com as ferramentas de sempre.",
    dynamicTitle: "Aprovado: {{count}} arquivos",
    plannedTitle: "Alterar {{count}} arquivos",
    status: { loading: "Aguardando...", done: "Aprovado" },
    tags: { cortex: "Cortex" },
    fields: {
      changes: {
        label: "Arquivos",
        description:
          "Cada arquivo que você quer alterar, mover ou excluir, com o caminho completo e, em poucas palavras, o que acontece com ele. Arquivos novos não precisam de aprovação.",
      },
    },
    submitButton: { label: "Aprovar", loadingText: "Salvando..." },
    response: {
      approved: { content: "Arquivos aprovados" },
      note: {
        content: "Nota",
        text: "O usuário aprovou estes arquivos. Faça as alterações agora.",
      },
    },
    action: { change: "Alterar", delete: "Excluir", move: "Mover" },
    notConfirmed:
      "Só o usuário pode aprovar esta lista. Nada foi alterado. Se outro assistente passou esta tarefa para você, termine com a lista de arquivos e alterações, para que ele possa propô-la no chat do usuário.",
    errors: {
      validation: {
        title: "Confira a lista",
        description: "A lista de arquivos está faltando ou não é válida.",
      },
      network: {
        title: "Sem conexão",
        description: "Não foi possível acessar o servidor.",
      },
      unauthorized: {
        title: "Login necessário",
        description: "Entre na sua conta primeiro.",
      },
      forbidden: {
        title: "Não permitido",
        description: "Isso não pode ser feito aqui.",
      },
      notFound: {
        title: "Não encontrado",
        description: "O arquivo não existe.",
      },
      server: {
        title: "Erro do servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      unknown: { title: "Erro", description: "Algo deu errado." },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Salve ou descarte primeiro.",
      },
      conflict: {
        title: "Conflito",
        description: "Os arquivos mudaram nesse meio-tempo.",
      },
    },
    success: {
      title: "Aprovado",
      description: "O assistente pode fazer estas alterações.",
    },
  },
};
