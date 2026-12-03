import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Enviar URLs ao IndexNow",
    titleShort: "IndexNow",
    description:
      "Avise Bing, Yandex, Seznam, Naver e Yep sobre URLs novas ou alteradas no sitemap. Só funciona em produção e ignora URLs que já foram enviadas.",
    tag: "SEO",
    container: {
      title: "Execução do IndexNow",
      description: "Dados enviados aos mecanismos de busca",
    },
    fields: {
      force: {
        label: "Reenviar todas as URLs",
        description:
          "Envie de novo todas as URLs do sitemap, inclusive as que não mudaram.",
      },
      dryRun: {
        label: "Simulação",
        description: "Conte as URLs pendentes sem enviá-las.",
      },
    },
    response: {
      status: "Status",
      host: "Host",
      totalUrls: "URLs do sitemap",
      pendingUrls: "URLs pendentes",
      submittedUrls: "URLs enviadas",
      requests: "Solicitações enviadas",
    },
    errors: {
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre com uma conta de administrador para enviar URLs.",
      },
      forbidden: {
        title: "Só para administradores",
        description: "Só administradores podem enviar URLs ao IndexNow.",
      },
      server: {
        title: "Falha no envio",
        description:
          "O IndexNow recusou o envio ou houve uma falha ao gerar o sitemap. Confira o log do servidor.",
      },
      unknown: {
        title: "Erro inesperado",
        description: "Ocorreu um erro ao enviar as URLs.",
      },
      validation: {
        title: "Dados inválidos",
        description: "Confira as opções enviadas.",
      },
      keyUnreachable: {
        title: "Arquivo de chave inacessível",
        description:
          "O arquivo de chave do IndexNow na raiz do site não retornou o código 200 com a chave. Nenhuma URL saiu. Confira o log do servidor.",
      },
      network: {
        title: "IndexNow inacessível",
        description:
          "A API do IndexNow não respondeu. A próxima execução tenta enviar as URLs pendentes.",
      },
    },
    success: {
      title: "Pronto",
      description: "A execução do IndexNow terminou.",
    },
  },
  enums: {
    status: {
      submitted: "Enviado",
      unchanged: "Sem novidades",
      dryRun: "Simulação",
      notProduction: "Ignorado fora de produção",
    },
  },
  task: {
    description:
      "A cada 15 minutos, envia ao IndexNow as URLs novas ou alteradas do sitemap (Bing, Yandex e parceiros).",
  },
};
