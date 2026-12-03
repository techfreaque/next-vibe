import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Privacidade bancária",
  description:
    "Separe as transações pessoais das empresariais antes de enviar os dados à contabilidade.",
  connection: "Conexão bancária",
  empty: "Nenhum item desta conexão aguarda revisão.",
  selectConnection:
    "Escolha uma conexão bancária para ver suas configurações de privacidade.",
  policy: "Configurações de privacidade",
  policyDescription:
    "Escolha quais dados bancários podem seguir para a contabilidade.",
  mode: "Modo",
  retention: "Prazo de retenção em dias",
  rules: "Regras",
  suggestions: "Sugestões de fornecedores",
  inbox: "Fila de revisão",
  decision: "Como tratar esta movimentação",
  decisionDescription:
    "Marque como empresarial para importar a movimentação ou como privada para apagar os dados.",
  operation: "Ação da regra",
  ruleField: "Campo a comparar",
  ruleMatch: "Tipo de correspondência",
  literal: "Texto literal",
  outcome: "Resultado",
  ruleSupplier: "Fornecedor para somar os valores (opcional)",
  chooseSupplier: "Escolher fornecedor",
  clearSupplier: "Limpar seleção de fornecedor",
  identity: "Identificação da movimentação",
  always: "Sempre aplicar esta decisão à mesma contraparte",
  apply: "Aplicar",
  saved: "Salvo",
  ruleSaved: "Regra salva",
  ruleFailed: "A movimentação foi salva, mas não foi possível salvar a regra.",
  addSuggestion: "Adicionar regra de movimentação empresarial",
  editPolicy: "Editar política",
  editRule: "Adicionar ou editar regra",
  approving: "Aguardando importação para a contabilidade",
  privateAction: "Manter esta movimentação privada",
  businessAction: "Enviar para a contabilidade",
  expires: "Expira em {{date}}",
  businessExplanation:
    "No modo exclusivamente empresarial, novas movimentações sem regra correspondente seguem para a contabilidade.",
  modes: {
    mixed: "Conta de uso misto",
    business: "Conta de uso exclusivamente empresarial",
  },
  outcomes: {
    business: "Empresarial",
    private: "Privada",
  },
  ruleFields: {
    counterparty: "Contraparte",
    iban: "IBAN",
    description: "Descrição",
  },
  matches: {
    equals: "Correspondência exata",
    contains: "Contém",
    startsWith: "Começa com",
  },
  operations: {
    policy: "Alterar política",
    set: "Adicionar ou substituir regra",
    remove: "Remover regra",
  },
  errors: {
    forbidden: "Você não tem acesso a esta conexão bancária.",
    invalid: "Confira os campos e tente de novo.",
    conflict: "A movimentação mudou ou o comprovante expirou.",
    unavailable:
      "Não foi possível concluir a operação de privacidade bancária.",
    import: "Não foi possível importar a movimentação aprovada.",
  },
  firstSetupHint:
    "O filtro de privacidade já vem ativado. Só chegam à contabilidade as transações que atendem às suas regras empresariais. O sistema descarta as transações privadas e as que não reconhece. Agora escolha os fornecedores que quer incluir.",
};
