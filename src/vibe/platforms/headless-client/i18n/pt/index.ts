import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Cliente headless",
    titleShort: "headless",
    description: "Inicie o cliente de conexão remota sem interface",
    form: {
      title: "Cliente headless",
      description:
        "Abre conexões WebSocket reversas e inicia o executor de ferramentas sem subir um servidor web.",
    },
    fields: {
      computerName: {
        title: "Nome do computador",
        description:
          "Identificador desta máquina. Por padrão, usa o hostname do sistema operacional.",
      },
      remoteUrl: {
        title: "URL remota",
        description: "URL da instância na nuvem à qual você quer se conectar",
      },
      leadId: {
        title: "ID do lead",
        description: "UUID do seu lead na instância remota",
      },
      token: {
        title: "Token",
        description: "Token de autenticação da conexão",
      },
      output: { title: "Saída" },
    },
    errors: {
      validation: {
        title: "Dados inválidos",
        description: "Dados informados inválidos",
      },
      network: { title: "Erro de rede", description: "Erro de rede" },
      unauthorized: {
        title: "Login necessário",
        description: "Login necessário",
      },
      forbidden: { title: "Acesso negado", description: "Acesso negado" },
      notFound: { title: "Não encontrado", description: "Não encontrado" },
      server: { title: "Erro no servidor", description: "Erro no servidor" },
      unknown: { title: "Erro desconhecido", description: "Erro desconhecido" },
      conflict: { title: "Conflito", description: "Conflito" },
      migrationFailed: "A migração falhou",
      migrationError: "Erro de migração",
    },
    success: {
      title: "Cliente headless iniciado",
      description:
        "Conexões WebSocket reversas abertas, aguardando chamadas de ferramentas",
    },
  },
};
