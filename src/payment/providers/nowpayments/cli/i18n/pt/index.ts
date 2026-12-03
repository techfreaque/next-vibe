import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "CLI da NOWPayments",
    titleShort: "NOWPayments",
    description:
      "Inicie um túnel ngrok para encaminhar webhooks da NOWPayments",
    category: "Pagamento",
    tags: {
      nowpayments: "NOWPayments",
      cli: "CLI",
      webhook: "Webhook",
    },
    form: {
      title: "Túnel para a NOWPayments",
      description:
        "Inicie um túnel ngrok para receber webhooks da NOWPayments no seu ambiente local",
      fields: {
        port: {
          label: "Porta",
          description: "Porta local para o túnel (padrão: 3000)",
          placeholder: "3000",
        },
      },
    },
    errors: {
      notInstalled: {
        instructions:
          "Para instalar o ngrok:\n\n1. Acesse https://ngrok.com/download\n2. Baixe o ngrok para sua plataforma\n3. Extraia o arquivo e mova o executável para uma pasta do PATH\n4. Execute ngrok authtoken YOUR_AUTH_TOKEN (pegue seu token em https://dashboard.ngrok.com/get-started/your-authtoken)\n\nVocê também pode usar um gerenciador de pacotes:\n- macOS: brew install ngrok/ngrok/ngrok\n- Linux: snap install ngrok\n- Windows: choco install ngrok",
        title: "ngrok não instalado",
        description:
          "Você precisa do ngrok para iniciar o túnel. Instale e tente de novo.",
      },
      validationFailed: {
        title: "Erro de validação",
        description: "Parâmetros inválidos",
      },
      networkError: {
        title: "Erro de rede",
        description: "Falha na conexão de rede",
      },
      unauthorized: {
        title: "Não autorizado",
        description: "É preciso entrar na conta",
      },
      forbidden: {
        title: "Acesso negado",
        description: "Acesso negado",
      },
      notFound: {
        title: "Não encontrado",
        description: "Recurso não encontrado",
      },
      serverError: {
        noTunnelUrl: "Não foi possível ler a URL do túnel ngrok",
        title: "Erro no servidor",
        description: "Não foi possível iniciar o túnel",
      },
      unknownError: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro desconhecido",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Há alterações que ainda não foram salvas",
      },
      conflict: {
        title: "Conflito",
        description: "Conflito de recurso",
      },
    },
    success: {
      title: "Túnel iniciado",
      description: "O túnel ngrok está ativo",
    },
  },
};
