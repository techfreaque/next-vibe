import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistema",
  tags: {
    remoteSync: "Sincronização remota",
  },
  taskSync: {
    post: {
      title: "Sincronização remota",
      titleShort: "Sincronizar",
      description:
        "Sincronização bidirecional por cursor entre instâncias. Envia os cursores locais e recebe apenas registros mais recentes.",
      instanceId: {
        label: "Nome da instância",
        description: "Identificador da instância chamadora",
      },
      syncCursors: {
        label: "Cursores de sincronização",
        description:
          "Cursores por domínio indicando a última posição sincronizada",
      },
      capabilitiesVersion: {
        label: "Versão de capacidades",
        description:
          "Versão do snapshot de capacidades da instância receptora mantida pela chamadora",
      },
      senderCapabilitiesVersion: {
        label: "Versão de capacidades do remetente",
        description:
          "Versão do snapshot de capacidades da própria instância chamadora",
      },
      capabilitiesJson: {
        label: "JSON de capacidades",
        description:
          "Snapshot do manifesto de ferramentas para registrar nesta instância",
      },
      pushPayloads: {
        label: "Payloads de envio",
        description:
          "Registros da chamadora mais recentes que seus cursores de envio, aplicados aqui antes da serialização da resposta (push-pull bidirecional)",
      },
      syncPayloads: {
        label: "Payloads de sincronização",
        description:
          "Registros mais recentes que os cursores informados, por domínio",
      },
      syncCounts: {
        label: "Contagens de sincronização",
        description: "Número de registros retornados por domínio",
      },
      remoteCursors: {
        label: "Cursores remotos",
        description:
          "Cursores atuais desta instância; avance os cursores locais até eles",
      },
      remoteCapabilitiesVersion: {
        label: "Versão remota de capacidades",
        description: "Versão atual das capacidades desta instância",
      },
      capabilities: {
        label: "Capacidades",
        description: "Snapshot do manifesto de ferramentas desta instância",
      },
      serverTime: {
        label: "Hora do servidor",
        description: "Data e hora atual do servidor",
      },
      errors: {
        validation: {
          title: "Erro de validação",
          description: "Solicitação de sincronização inválida",
        },
        unauthorized: {
          title: "Login necessário",
          description: "Autenticação necessária",
        },
        internal: {
          title: "Erro de sincronização",
          description: "Ocorreu um erro durante a sincronização",
        },
        forbidden: {
          title: "Acesso negado",
          description: "Você não tem permissão para sincronizar",
        },
        notFound: {
          title: "Não encontrado",
          description: "Destino da sincronização não encontrado",
        },
        network: {
          title: "Erro de conexão",
          description: "Não foi possível alcançar o endpoint de sincronização",
        },
        unknown: {
          title: "Erro desconhecido",
          description: "Ocorreu um erro inesperado",
        },
        unsaved: {
          title: "Alterações não salvas",
          description: "Há alterações que ainda não foram salvas",
        },
        conflict: {
          title: "Conflito",
          description: "Conflito de sincronização detectado",
        },
      },
      success: {
        title: "Sincronizado",
        description: "Sincronização concluída com sucesso",
      },
    },
  },
};
