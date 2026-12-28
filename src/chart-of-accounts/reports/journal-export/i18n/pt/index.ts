import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Exportar livro diário em CSV",
  description:
    "Exporte as partidas dos lançamentos efetivados, incluindo estornos, para uma empresa e uma moeda.",
  search: "Número do lançamento, descrição ou referência",
  company: "Empresa",
  currency: "Moeda",
  currencyHint: "Informe o código de três letras da moeda, como EUR.",
  otherCurrency: "Outra moeda",
  debitCount: "Partidas a débito",
  creditCount: "Partidas a crédito",
  invalidLine:
    "Uma partida salva tem uma classificação de débito ou crédito inválida.",
  from: "De",
  to: "Até",
  prepare: "Preparar CSV",
  preparing: "Preparando CSV…",
  download: "Baixar CSV",
  copy: "Copiar CSV",
  copied: "CSV copiado",
  copyFailed: "Não foi possível copiar o CSV. Tente de novo.",
  filename: "Nome do arquivo",
  rowCount: "Partidas do livro diário",
  invalidDates:
    "Escolha um intervalo válido. A data final deve ser igual ou posterior à inicial.",
  tooLarge:
    "A exportação ultrapassa 10.000 partidas ou 5 MiB. Reduza o intervalo de datas e tente de novo.",
  ready: "CSV pronto",
  back: "Voltar",
  selectCompany: "Escolha uma empresa para exportar o livro diário em CSV.",
  readyToPrepare: "Tudo pronto para preparar o CSV do livro diário",
  readyToPrepareHint:
    "Escolha a moeda e o intervalo acima. Em seguida, prepare o arquivo para baixar ou copiar as partidas efetivadas.",
  emptyTitle: "Nenhuma partida efetivada neste intervalo",
  emptyMessage:
    "Nenhum lançamento efetivado corresponde à empresa, à moeda e às datas selecionadas. Abra o livro diário para conferir os rascunhos ou escolha outro intervalo.",
  openJournal: "Abrir livro diário",
  headerEntry: "Número do lançamento",
  headerDate: "Data contábil",
  headerPosted: "Data de efetivação (UTC)",
  headerSource: "Origem",
  headerAccountCode: "Código da conta",
  headerAccountName: "Nome da conta",
  headerDescription: "Descrição do lançamento",
  headerLineDescription: "Descrição da partida",
  headerCurrency: "Moeda",
  headerDebit: "Débito",
  headerCredit: "Crédito",
  errors: {
    unauthorized: {
      title: "Acesso não autorizado",
      description: "É preciso entrar na conta",
    },
    validation: {
      title: "Erro de validação",
      description: "Confira todos os campos",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Permissões insuficientes",
    },
    server: {
      title: "Erro no servidor",
      description: "A operação falhou. Tente de novo.",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    conflict: { title: "Conflito", description: "Conflito de dados" },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o servidor",
    },
    notFound: {
      title: "Não encontrado",
      description: "Recurso não encontrado",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações pendentes",
    },
  },
  tags: { journal: "livro diário", export: "exportação" },
};
