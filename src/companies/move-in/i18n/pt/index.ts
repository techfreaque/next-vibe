import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Mudança: importe os seus dados",
  titleShort: "Mudança",
  description:
    "Traga clientes, fornecedores e produtos do lexoffice, sevdesk ou de uma lista Excel. Vê cada linha antes de guardar.",
  company: "Empresa",
  kind: "O que está no ficheiro?",
  file: "Escolher ficheiro",
  fileHint:
    "CSV ou Excel, até 2 MB. A primeira linha tem os nomes das colunas.",
  check: "Verificar ficheiro",
  apply: "Guardar agora",
  saved: "{{count}} guardados",
  found: "Linhas prontas a guardar: {{count}}",
  summary: "Já existiam: {{exists}}. Com erros: {{errors}}.",
  ignored: "Não importado: {{columns}}",
  history: "Importações anteriores",
  historyDescription: "Cada importação e como a anular.",
  noHistory: "Ainda nada importado.",
  undo: "Anular",
  undoDescription:
    "Apaga o que esta importação criou. O que já está num documento é arquivado.",
  undone: "Anulada",
  undoResult: "Apagados: {{removed}}. Arquivados por estarem em uso: {{kept}}.",
  removed: "Apagados",
  kept: "Arquivados",
  kinds: {
    customers: "Clientes",
    suppliers: "Fornecedores",
    products: "Produtos",
  },
  statuses: {
    ready: "pronta",
    created: "guardada",
    exists: "já existe",
    error: "erro",
  },
  rows: {
    noName: "Esta linha não tem nome.",
    country: "País desconhecido «{{value}}». Use o código, por exemplo DE.",
    price: "«{{value}}» não é um preço.",
    taxRate: "«{{value}}» não é uma taxa de imposto.",
    tooLong: "O nome tem mais de 255 caracteres.",
  },
  errors: {
    file: "Não é possível ler o ficheiro. Escolha um CSV ou Excel até 2 MB com nomes de colunas na primeira linha, como Firma ou Name.",
    rows: "O ficheiro deve ter entre 1 e {{max}} linhas.",
    forbidden: "Não pode importar para esta empresa.",
    notFound: "Esta importação já não existe.",
    conflict: "Esta importação já foi anulada.",
    server: "A importação falhou. Nada mais foi guardado.",
  },
};
