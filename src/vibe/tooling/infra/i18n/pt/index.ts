import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Infraestrutura",
  type: "Infraestrutura",

  enums: {
    infraStatus: {
      pending: "Pendente",
      provisioning: "Provisionando",
      ready: "Pronto",
      degraded: "Degradado",
      error: "Erro",
    },
    componentStatus: {
      unknown: "Desconhecido",
      healthy: "Normal",
      degraded: "Degradado",
      down: "Fora do ar",
    },
    scaleComponent: {
      web: "Web (Next.js)",
      tasks: "Executor de tarefas",
      storage: "Armazenamento (MinIO)",
    },
  },

  errors: {
    noControlPlane:
      "Nenhuma conexão SSH tem a tag control-plane. Adicione a tag a um servidor nas configurações de SSH.",
    noClusterNodes:
      "Nenhuma conexão SSH tem uma tag de nó do cluster. Adicione a tag control-plane a pelo menos um servidor.",
    kubeconfigMissing:
      "Arquivo kubeconfig não encontrado. Execute cluster-init primeiro.",
    pulumiNotInstalled:
      "A CLI do Pulumi não está instalada. Instale com: curl -fsSL https://get.pulumi.com | sh",
    sshExecFailed: "Falha no comando SSH no nó",
    k3sInstallFailed: "Falha na instalação do k3s",
    scaleTargetNotFound: "Deployment não encontrado no cluster",
    connectionNotFound: "Conexão SSH não encontrada",
    encryptionFailed: "Falha ao descriptografar as credenciais",
    connectTimeout: "A conexão SSH excedeu o tempo limite",
    sshAuthFailed: "Falha na autenticação SSH",
    sshConnectionFailed: "Falha na conexão SSH",
    fingerprintMismatch: "A impressão digital da chave SSH do host não confere",
  },

  cluster: {
    init: {
      post: {
        title: "Inicializar cluster",
        titleShort: "Iniciar cluster",
        description:
          "Provisione o k3s nos servidores SSH com as tags definidas. A operação instala k3s, bancos de dados, Redis, MinIO e ingress.",
        container: { title: "Inicialização do cluster" },
        fields: {
          clusterName: {
            label: "Nome do cluster",
            description:
              "Nome deste cluster, usado no kubeconfig e nos rótulos",
            placeholder: "next-vibe-prod",
          },
          domain: {
            label: "Domínio",
            description:
              "Domínio base do ingress (ex.: example.com → app.example.com)",
            placeholder: "example.com",
          },
          email: {
            label: "E-mail",
            description:
              "E-mail de contato para os certificados TLS da Let's Encrypt",
            placeholder: "admin@example.com",
          },
          k3sVersion: {
            label: "Versão do k3s",
            description: "Versão do k3s a instalar",
            placeholder: "v1.31.0+k3s1",
          },
          dryRun: {
            label: "Simulação",
            description: "Veja o que seria instalado sem aplicar alterações",
          },
          skipDatabase: {
            label: "Pular banco de dados",
            description: "Pule a instalação do PostgreSQL via CloudNativePG",
          },
          skipRedis: {
            label: "Pular Redis",
            description: "Pule a instalação do Redis Sentinel",
          },
          skipStorage: {
            label: "Pular armazenamento",
            description: "Pule a instalação do armazenamento distribuído MinIO",
          },
          skipIngress: {
            label: "Pular ingress",
            description: "Pule a instalação do nginx-ingress e do cert-manager",
          },
        },
        response: {
          success: { title: "Sucesso" },
          message: { title: "Mensagem" },
          nodesProvisioned: { title: "Nós provisionados" },
          componentsInstalled: { title: "Componentes instalados" },
          kubeconfig: { title: "Kubeconfig" },
          duration: { title: "Duração (ms)" },
        },
        success: {
          title: "Cluster pronto",
          description: "Cluster k3s provisionado",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Configuração de cluster inválida",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "É preciso se autenticar",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso de administrador obrigatório",
          },
          server: {
            title: "Falha no provisionamento",
            description: "Falha ao inicializar o cluster",
          },
          notFound: {
            title: "Nenhum nó encontrado",
            description: "Nenhuma conexão SSH tem uma tag de nó do cluster",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: {
            title: "Conflito",
            description: "O cluster já existe ou está em provisionamento",
          },
          network: {
            title: "Erro de rede",
            description: "Não foi possível acessar os nós do cluster",
          },
        },
      },
    },
    status: {
      get: {
        title: "Status do cluster",
        titleShort: "Status do cluster",
        description:
          "Veja a integridade dos nós do k8s, a contagem de pods e o status dos componentes",
        container: { title: "Status do cluster" },
        response: {
          nodes: { title: "Nós" },
          components: { title: "Componentes" },
          overallStatus: { title: "Status geral" },
          podCounts: { title: "Contagem de pods" },
        },
        success: {
          title: "Status consultado",
          description: "Status do cluster carregado",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros inválidos",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "É preciso se autenticar",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso de administrador obrigatório",
          },
          server: {
            title: "Erro no servidor",
            description: "Falha ao consultar o status do cluster",
          },
          notFound: {
            title: "Cluster ausente",
            description:
              "Nenhum cluster configurado. Execute cluster-init primeiro.",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Não foi possível acessar o cluster",
          },
        },
      },
    },
  },

  deploy: {
    push: {
      post: {
        title: "Implantar",
        titleShort: "Implantar",
        description:
          "Aplique alterações de infraestrutura pelo Pulumi (pulumi up)",
        container: { title: "Implantar" },
        fields: {
          stack: {
            label: "Stack",
            description: "Nome da stack do Pulumi",
            placeholder: "prod",
          },
          skipPreview: {
            label: "Pular prévia",
            description: "Aplique as alterações sem mostrar uma prévia",
          },
        },
        response: {
          success: { title: "Sucesso" },
          message: { title: "Mensagem" },
          changes: { title: "Alterações" },
          duration: { title: "Duração (ms)" },
        },
        success: {
          title: "Implantação concluída",
          description: "Infraestrutura implantada",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Configuração de implantação inválida",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "É preciso se autenticar",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso de administrador obrigatório",
          },
          server: {
            title: "Falha na implantação",
            description: "Falha no comando pulumi up",
          },
          notFound: {
            title: "Cluster ausente",
            description: "Nenhum cluster configurado",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: {
            title: "Conflito",
            description: "Já há uma implantação em andamento",
          },
          network: {
            title: "Erro de rede",
            description: "Não foi possível acessar o cluster",
          },
        },
      },
    },
    preview: {
      post: {
        title: "Prévia da implantação",
        titleShort: "Prévia",
        description:
          "Veja as alterações na infraestrutura sem aplicá-las (pulumi preview)",
        container: { title: "Prévia da implantação" },
        fields: {
          stack: {
            label: "Stack",
            description: "Nome da stack do Pulumi",
            placeholder: "prod",
          },
        },
        response: {
          success: { title: "Sucesso" },
          message: { title: "Mensagem" },
          preview: { title: "Prévia" },
          duration: { title: "Duração (ms)" },
        },
        success: {
          title: "Prévia pronta",
          description: "Prévia gerada",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Configuração inválida",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "É preciso se autenticar",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso de administrador obrigatório",
          },
          server: {
            title: "Falha na prévia",
            description: "Falha no comando pulumi preview",
          },
          notFound: {
            title: "Cluster ausente",
            description: "Nenhum cluster configurado",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Não foi possível acessar o cluster",
          },
        },
      },
    },
  },

  scale: {
    replicas: {
      post: {
        title: "Ajustar réplicas",
        titleShort: "Ajustar réplicas",
        description: "Ajuste o número de réplicas de um deployment no cluster",
        container: { title: "Ajustar réplicas do deployment" },
        fields: {
          component: {
            label: "Componente",
            description: "Deployment que você quer redimensionar",
          },
          replicas: {
            label: "Réplicas",
            description: "Número desejado de réplicas (0 = pausar)",
            placeholder: "2",
          },
        },
        response: {
          success: { title: "Sucesso" },
          message: { title: "Mensagem" },
          previousReplicas: { title: "Réplicas anteriores" },
          newReplicas: { title: "Novas réplicas" },
        },
        success: {
          title: "Réplicas ajustadas",
          description: "Número de réplicas do deployment atualizado",
        },
        errors: {
          validation: {
            title: "Erro de validação",
            description: "Parâmetros de escala inválidos",
          },
          unauthorized: {
            title: "Autenticação necessária",
            description: "É preciso se autenticar",
          },
          forbidden: {
            title: "Acesso negado",
            description: "Acesso de administrador obrigatório",
          },
          server: {
            title: "Falha ao ajustar réplicas",
            description:
              "Não foi possível alterar o número de réplicas do deployment",
          },
          notFound: {
            title: "Deployment não encontrado",
            description: "Deployment não encontrado no cluster",
          },
          unknown: {
            title: "Erro desconhecido",
            description: "Ocorreu um erro inesperado",
          },
          unsavedChanges: {
            title: "Alterações não salvas",
            description: "Alterações não salvas detectadas",
          },
          conflict: { title: "Conflito", description: "Ocorreu um conflito" },
          network: {
            title: "Erro de rede",
            description: "Não foi possível acessar o cluster",
          },
        },
      },
    },
  },
};
