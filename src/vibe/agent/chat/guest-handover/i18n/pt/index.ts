import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { maintenance: "Manutenção" },
  post: {
    title: "Passar o conteúdo de visitantes para as contas",
    titleShort: "Conteúdo de visitantes",
    description:
      "Atribui os resultados do Create, os chats e as pastas feitos como visitante à conta que essa pessoa criou. Quem tem duas contas fica como está.",
    submit: "Executar",
    dryRun: "Simulação",
    dryRunHint: "Mostra o que seria movido, sem alterar nada",
    undoKeys: "Desfazer estas entradas",
    undoKeysHint:
      "Chaves para desfazer de uma execução anterior. Elas voltam para o visitante e nada mais muda.",
    found: "Encontradas",
    changed: "Alteradas",
    accounts: "Contas",
    rows: "Entradas",
    nothing: "Nada pendente",
    nothingHint:
      "Todas as entradas de visitantes com dono certo já estão na conta.",
    kindLabel: "Tipo",
    kind: { studio: "Resultado do Create", folder: "Pasta", chat: "Chat" },
    undoKey: "Chave para desfazer",
    account: "Conta",
    success: "Execução concluída",
    errors: {
      validation: {
        title: "Confira as chaves para desfazer",
        description: "Pelo menos uma chave não é válida.",
      },
      access: {
        title: "Sem acesso",
        description: "Só administradores podem executar isto.",
      },
      server: {
        title: "A execução falhou",
        description: "Nada foi alterado. A causa está no registro de erros.",
      },
      network: {
        title: "Sem conexão",
        description: "Verifique a conexão e execute de novo.",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Os dados ainda não foram enviados.",
      },
    },
  },
};
