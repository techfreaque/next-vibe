import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  network: {
    signup: "Rede no cadastro",
    payment: "Rede do pagamento",
    attribution: "Dados de rede da DB-IP",
    residential: "Residencial",
    mobile: "Móvel",
    hosting: "Hospedagem",
    vpn: "VPN",
    proxy: "Proxy",
    tor: "Tor",
    relay: "Retransmissão",
    unknown: "Desconhecida",
  },
  update: {
    post: {
      title: "Atualizar a base de países dos visitantes",
      titleShort: "Atualizar geolocalização por IP",
      description:
        "Importa a tabela mensal de países da DB-IP e preenche o país dos leads sem essa informação. As consultas são locais e dispensam chamadas à API a cada visita.",
      tag: "Geolocalização por IP",
      container: {
        title: "Base de geolocalização por IP",
        description:
          "Dados de país e ASN por IP fornecidos pela DB-IP (CC BY 4.0). Lista de ASNs de hospedagem: bad-asn-list (MIT)",
      },
      fields: {
        force: {
          label: "Forçar download",
          description:
            "Baixe a versão mais recente mesmo se ela já estiver armazenada",
        },
      },
      response: {
        status: "Status",
        version: "Versão",
        asnVersion: "Versão da lista de ASNs",
        v4Ranges: "Faixas IPv4",
        v6Ranges: "Faixas IPv6",
        backfilled: "Leads com país identificado",
        unresolved: "Leads ainda sem país identificado",
      },
      errors: {
        unauthorized: {
          title: "Você precisa entrar",
          description:
            "Entre como administrador para atualizar a base de geolocalização.",
        },
        forbidden: {
          title: "Acesso negado",
          description:
            "Só administradores podem atualizar a base de geolocalização.",
        },
        server: {
          title: "Falha na atualização",
          description:
            "Não foi possível atualizar a base de geolocalização. Confira os logs.",
        },
        unknown: {
          title: "Erro inesperado",
          description: "Algo deu errado ao atualizar a base de geolocalização.",
        },
        validation: {
          title: "Entrada inválida",
          description: "Confira os campos da solicitação.",
        },
        network: {
          title: "Erro de rede",
          description:
            "Não foi possível acessar a fonte dos dados de geolocalização.",
        },
      },
      success: {
        title: "Base de geolocalização verificada",
        description: "A tabela de países está atualizada.",
      },
    },
    task: {
      description:
        "Atualização mensal da tabela da DB-IP e preenchimento do país dos leads a cada hora",
    },
  },
  enums: {
    updateStatus: {
      updated: "Atualizada",
      current: "Já está atualizada",
      unavailable: "Falha no download",
    },
  },
};
