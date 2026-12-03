import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  app: {
    title: "Instalador do unbottled.ai",
    name: "unbottled.ai",
    tagline: "feito com next-vibe",
  },
  rail: {
    steps: {
      welcome: "Boas-vindas",
      folder: "Pasta",
      tools: "Ferramentas",
      source: "Baixar",
      configure: "Configurar",
      launch: "Iniciar",
      finish: "Concluído",
    },
    language: "Idioma",
    themeLight: "Modo claro",
    themeDark: "Modo escuro",
    version: "Versão {{version}}",
  },
  common: {
    back: "Voltar",
    continue: "Continuar",
    retry: "Tentar novamente",
    showDetails: "Mostrar detalhes",
    hideDetails: "Ocultar detalhes",
    pending: "Aguardando",
    working: "Em andamento",
    done: "Concluído",
    failed: "Com falha",
    skipped: "Ignorado",
    copy: "Copiar",
    copied: "Copiado",
    recommended: "Recomendado",
    whatNow: "Como resolver",
    noOutput: "Ainda não há saída.",
  },
  welcome: {
    title: "Sua plataforma de IA no seu computador.",
    subtitle:
      "Instale o unbottled.ai em poucos cliques, sem abrir o terminal nem digitar a senha do sistema.",
    points: {
      tools: {
        title: "Preparar as ferramentas",
        body: "O instalador verifica o Git e o Bun. O que faltar vai para sua pasta de usuário.",
      },
      folder: {
        title: "Baixar o unbottled.ai",
        body: "Escolha a pasta. Você pode baixar a cópia padrão ou criar uma cópia privada no seu GitHub.",
      },
      run: {
        title: "Iniciar e entrar",
        body: "Crie o acesso de administrador, conecte sua IA e abra o unbottled.ai no navegador.",
      },
    },
    duration:
      "A instalação leva de 5 a 15 minutos, dependendo da sua conexão, e precisa de cerca de 5 GB livres.",
    start: "Iniciar configuração",
  },
  launcher: {
    resetDone: "Nova senha salva. Use-a para entrar.",
    resetSave: "Salvar e reiniciar",
    newPassword: "Nova senha de administrador",
    resetPassword: "Redefinir senha de administrador",
    updateFailed:
      "A atualização falhou. Sua cópia tem alterações locais ou está sem conexão.",
    updated: "Atualizado e em execução.",
    update: "Atualizar",
    title: "unbottled.ai",
    subtitle: "Sua cópia neste computador.",
    folder: "Pasta",
    address: "Endereço",
    running: "Em execução",
    stopped: "Parado",
    start: "Iniciar o unbottled.ai",
    starting: "Iniciando o unbottled.ai",
    open: "Abrir o unbottled.ai",
    stop: "Parar",
    failed: "O unbottled.ai não iniciou.",
    another: "Configurar outra cópia",
  },
  folder: {
    useInside: "Usar uma nova subpasta",
    title: "Onde você quer instalar o unbottled.ai?",
    subtitle:
      "Escolha uma pasta nova, vazia ou que já tenha o unbottled.ai. Se já houver uma cópia, a configuração usa os arquivos existentes sem sobrescrevê-los.",
    label: "Pasta de instalação",
    browse: "Procurar",
    pickerTitle: "Escolher a pasta do unbottled.ai",
    status: {
      new: "O instalador vai criar esta pasta.",
      empty: "Pasta vazia. Você pode continuar.",
      checkout:
        "O unbottled.ai já está aqui. A instalação continua com esta cópia e preserva seus arquivos.",
      occupied:
        "Esta pasta contém outros arquivos. Escolha uma pasta vazia ou crie uma nova.",
      file: "Selecione uma pasta. O local escolhido é um arquivo.",
      unwritable:
        "Você não tem permissão para gravar neste local. Escolha uma pasta dentro da sua pasta de usuário.",
    },
  },
  tools: {
    title: "Preparando as ferramentas",
    subtitle:
      "O unbottled.ai precisa do Git e do Bun. O instalador coloca o que faltar na sua pasta de usuário, sem pedir acesso de administrador.",
    git: {
      title: "Git",
      body: "Baixa o unbottled.ai e suas atualizações.",
    },
    bun: {
      title: "Bun",
      body: "Executa o unbottled.ai. É um ambiente rápido para rodar JavaScript.",
    },
    ready: "As duas ferramentas estão prontas.",
  },
  source: {
    preparing: "Preparando o download",
    subtitleRunning:
      "O download está rodando em segundo plano. Você pode continuar usando o computador.",
    title: "Baixar o unbottled.ai",
    subtitle:
      "Escolha o tipo de cópia. A padrão serve para a maioria das pessoas.",
    public: {
      title: "Cópia padrão",
      body: "Baixe o unbottled.ai do GitHub e receba atualizações quando quiser.",
    },
    private: {
      title: "Cópia privada no seu GitHub",
      body: "Para quem quer alterar o código. Basta uma conta grátis no GitHub. Você continua recebendo atualizações.",
      noAccount: "Criar conta no GitHub",
    },
    summary: {
      public: "Cópia padrão do GitHub",
      private: "Cópia privada no seu GitHub: {{repo}}",
    },
    existing: "Usando a cópia do unbottled.ai que já está em {{dir}}.",
    github: {
      checking: "Verificando o acesso ao GitHub",
      missing:
        "A CLI do GitHub ainda precisa ser instalada. O instalador baixa a ferramenta na sua pasta de usuário.",
      install: "Baixar a CLI do GitHub",
      installing: "Baixando a CLI do GitHub",
      installFailed: "Falha ao baixar a CLI do GitHub ({{error}})",
      signInTitle: "Entrar no GitHub",
      signInBody:
        "Autorize este instalador em github.com. O unbottled.ai não armazena dados dessa autorização.",
      signIn: "Entrar com GitHub",
      codeLabel: "Seu código de uso único",
      openGithub: "Copiar código e abrir o GitHub",
      waiting: "Aguardando sua autorização em github.com",
      signInFailed:
        "Não foi possível concluir o acesso ao GitHub. Tente novamente.",
      signedIn: "Você entrou como {{user}}",
      repoName: "Nome do repositório",
      repoHint: "O instalador cria um repositório privado na sua conta.",
      repoInvalid: "Use letras, números, pontos, hífens ou sublinhados.",
      needSignIn: "Entre no GitHub primeiro.",
    },
    progress:
      "{{received}} de cerca de {{total}} MB a {{speed}} MB/s. Faltam cerca de {{minutes}} min.",
    progressReceived: "{{received}} de cerca de {{total}} MB",
    cancel: "Cancelar",
    cancelled: "Download cancelado. Os arquivos incompletos foram removidos.",
    start: "Baixar",
    startPrivate: "Baixar e criar cópia privada",
    tasks: {
      clone: {
        title: "Baixar o unbottled.ai",
        body: "Cerca de 1 GB.",
      },
      github: {
        title: "Criar cópia privada",
        body: "Cria um repositório privado e envia o código para ele.",
      },
      dependencies: {
        title: "Instalar pacotes",
        body: "Bibliotecas que o unbottled.ai usa para rodar.",
      },
    },
    ready: "O unbottled.ai já foi baixado. Agora você pode configurá-lo.",
  },
  configure: {
    title: "Configure sua instalação",
    subtitle:
      "Sua conexão de IA e seu acesso de administrador ficam só na pasta do unbottled.ai.",
    admin: {
      title: "Acesso de administrador da sua cópia",
      body: "Crie um acesso separado para usar o unbottled.ai neste computador. Sua conta do unbottled.ai fica como está.",
      email: "E-mail",
      emailPlaceholder: "you@example.com",
      password: "Senha",
      passwordPlaceholder: "Pelo menos 8 caracteres",
      show: "Mostrar senha",
      hide: "Ocultar senha",
      useAccountEmail: "Usar meu e-mail do unbottled.ai",
    },
    ai: {
      title: "Conexão de IA",
      unbottled: {
        title: "Conta do unbottled.ai",
        short: "Seus créditos em todos os modelos",
        body: "Use a conta que você já tem no unbottled.ai, sem precisar gerenciar chaves de API.",
        email: "E-mail do unbottled.ai",
        password: "Senha do unbottled.ai",
        signup: "Criar conta grátis",
      },
      keys: {
        title: "Suas próprias chaves de API",
        short: "Use suas chaves",
        body: "Adicione chaves de qualquer provedor compatível. Uma já basta para começar. Você também pode configurar depois.",
        filled: "{{count}} adicionadas",
      },
      later: {
        title: "Configurar depois",
        short: "Conectar no app",
        body: "Comece sem IA. Você pode conectar um provedor no app quando quiser.",
      },
    },
    keep: {
      title: "Manter minhas configurações",
      body: "Esta pasta já está configurada. Mantenha o acesso de administrador e as chaves de IA atuais.",
    },
    checking: "Verificando seu acesso ao unbottled.ai",
    errors: {
      email: "Digite um endereço de e-mail válido.",
      password: "Use pelo menos 8 caracteres.",
      unbottled: "Digite seu e-mail e sua senha do unbottled.ai.",
      unbottledInvalid: "E-mail ou senha do unbottled.ai incorretos.",
      unbottledUnreachable:
        "Não foi possível conectar ao unbottled.ai agora. Tente novamente ou avance e conecte sua conta mais tarde no app.",
      keys: "Adicione pelo menos uma chave ou escolha Configurar depois.",
    },
    submit: "Salvar e iniciar",
  },
  launch: {
    title: "Iniciando o unbottled.ai",
    subtitle:
      "Na primeira execução, o instalador compila tudo. Isso leva um ou dois minutos.",
    tasks: {
      config: {
        title: "Salvar configurações",
        body: "As configurações ficam na pasta do unbottled.ai.",
      },
      server: {
        title: "Iniciar o unbottled.ai",
        body: "Roda só neste computador.",
      },
      account: {
        title: "Conectar conta do unbottled.ai",
        body: "Vincula sua conta a esta cópia.",
      },
    },
    accountFailed:
      "Não foi possível conectar sua conta do unbottled.ai. Confira o e-mail e a senha ou conecte a conta depois pelo app.",
    skipAccount: "Conectar depois",
    ready: "O unbottled.ai está em execução.",
  },
  finish: {
    title: "O unbottled.ai está em execução",
    subtitle: "Abra o app e entre com seu acesso de administrador.",
    address: "Endereço",
    folder: "Pasta",
    adminLogin: "Acesso de administrador",
    privateRepo: "Repositório privado",
    open: "Abrir o unbottled.ai",
    openFolder: "Abrir pasta",
    stop: "Parar o unbottled.ai",
    stopped:
      "O unbottled.ai está parado. Abra este instalador de novo para iniciá-lo.",
    close: "Fechar instalador",
    background:
      'O unbottled.ai continua rodando depois que você fecha esta janela. Ative "Iniciar quando eu entrar" para que ele volte a rodar quando você reiniciar o computador.',
  },
  autostart: {
    title: "Iniciar quando eu entrar",
    body: "O unbottled.ai roda em segundo plano depois que você entra no computador.",
  },
  errors: {
    generic: "Algo deu errado.",
    unexpected: "Erro inesperado ({{error}})",
  },
};
