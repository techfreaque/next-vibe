import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Solicitação inválida",
      description: "Não foi possível carregar o painel de publicações.",
    },
    unauthorized: {
      title: "Login necessário",
      description: "Não foi possível carregar o painel de publicações.",
    },
    forbidden: {
      title: "Só para administradores",
      description: "Você precisa ser administrador para ver as estatísticas",
    },
    notFound: {
      title: "Sem dados",
      description: "Não foi possível carregar o painel de publicações.",
    },
    server: {
      title: "Painel de publicações",
      description: "Não foi possível carregar o painel de publicações.",
    },
    network: {
      title: "Erro de rede",
      description: "Não foi possível acessar o painel de publicações",
    },
    unknown: {
      title: "Painel de publicações",
      description: "Não foi possível carregar o painel de publicações.",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "A solicitação entra em conflito com os dados atuais",
    },
  },
  title: "Painel de publicações",
  description:
    "Total de tópicos públicos no fórum e de envios registrados no IndexNow.",
  threads: "Tópicos públicos do fórum",
  savedUrls: "URLs registradas no IndexNow",
  snapshotOn: "Dados de {{date}} (UTC)",
  newestThread: "Tópico público mais recente",
  indexingSnapshot: "Registro do IndexNow",
  newestOn: "O tópico público mais recente é de {{date}}.",
  noThreads: "Ainda não há tópicos públicos.",
  indexingSavedOn:
    "Último registro do IndexNow em {{date}}. Os buscadores informam a indexação separadamente.",
  noIndexingSnapshot: "Esta instância ainda não registrou envios ao IndexNow.",
  noIndexingRecordsYet: "Ainda não há registros",
  loading: "Carregando painel de publicações…",
};
