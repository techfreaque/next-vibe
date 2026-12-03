import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Configure {{appName}}",
    description: "Configuração inicial da instância hospedada por você.",
  },
  stepOf: "Etapa {{current}} de {{total}}",
  steps: {
    admin: "Acesso de administrador",
    ai: "Conectar IA",
    extras: "Opções extras",
    done: "Concluído",
  },
  back: "Voltar",
  continue: "Continuar",
  getKey: "Obter uma chave",
  secretSaved: "Salvo. Deixe em branco para manter o valor atual.",
  errors: {
    saveFailed:
      "Não foi possível salvar. Confira o terminal em que o vibe dev está rodando e tente de novo.",
  },
  restart: {
    title: "Aplicando suas configurações",
    body: "A instância vai reiniciar para carregar as configurações. A página recarrega sozinha em alguns segundos.",
    slow: "Está demorando mais que o esperado?",
    reload: "Recarregar página",
    manualTitle: "Salvo",
    manualBody:
      "Reinicie o servidor para aplicar as novas configurações. Você pode continuar enquanto isso.",
    continue: "Continuar",
  },
  welcome: {
    title: "Sua instância está no ar.",
    body: "Crie seu acesso de administrador para proteger a instância e conecte uma IA para começar a conversar. Leva dois minutos.",
    inProgress:
      "A configuração desta instância já começou. Entre como administrador para concluir.",
    failed:
      "O acesso inicial de administrador falhou. Se você já trocou as credenciais, entre com as suas.",
    start: "Iniciar configuração",
    starting: "Iniciando",
    signIn: "Entrar como administrador",
  },
  readOnly: {
    title: "Configurações disponíveis só para leitura",
    body: "Esta instância usa as configurações do ambiente de implantação. Altere os valores nesse ambiente e reinicie o servidor.",
  },
  admin: {
    title: "Crie seu acesso de administrador",
    body: "Seu acesso substitui as credenciais padrão. Você vai usá-lo para entrar aqui e na CLI do vibe.",
    email: "E-mail",
    emailHelp:
      "Use este endereço para entrar. Nenhum e-mail será enviado para ele.",
    emailPlaceholder: "you@example.com",
    password: "Senha",
    passwordHelp:
      "Use pelo menos 8 caracteres. A senha fica criptografada nesta máquina.",
    confirm: "Repita a senha",
    save: "Salvar e continuar",
    errors: {
      email: "Informe um endereço de e-mail válido.",
      passwordShort: "Use pelo menos 8 caracteres.",
      passwordDefault: "Crie uma senha diferente da senha padrão.",
      mismatch: "As senhas não coincidem.",
    },
  },
  ai: {
    title: "Conectar IA",
    body: "Escolha de onde vêm os modelos. Basta uma opção para começar. Você pode adicionar outras quando quiser.",
    byo: "Ou use suas próprias chaves",
    keyLabel: "Chave de API de {{name}}",
    skip: "Pular por agora",
    unbottled: {
      title: "Sua conta unbottled.ai",
      recommended: "Recomendado",
      body: "Entre uma vez para usar todos os modelos do unbottled.ai, dos mais conhecidos aos abertos e sem censura. O uso consome seus créditos do unbottled.ai e dispensa chaves de outros provedores.",
      email: "E-mail do unbottled.ai",
      password: "Senha do unbottled.ai",
      advanced: "Avançado",
      serverUrl: "URL do servidor",
      serverUrlHelp:
        "Altere a URL apenas para conectar outra instância do next-vibe.",
      failed: "Não foi possível entrar. Confira seu e-mail e sua senha.",
      connect: "Conectar conta",
      connecting: "Conectando",
      connected: "Conexão com {{url}} estabelecida",
      unhealthy: "A conexão foi salva, mas o servidor não responde no momento.",
      disconnect: "Desconectar",
      noAccount: "Ainda não tem conta?",
      createAccount: "Criar conta",
    },
    claude: {
      title: "Claude Code",
      detectedBadge: "Detectado",
      missingBadge: "Não instalado",
      detected:
        "O Claude Code já está nesta máquina. Os modelos Claude usam sua assinatura Claude e dispensam configuração aqui.",
      missing:
        "Instale a CLI claude e entre para usar sua assinatura Claude. Depois, reinicie o vibe dev.",
    },
  },
  fields: {
    smtpHost: {
      label: "Servidor SMTP",
      help: "Seu servidor de e-mail, como smtp.example.com.",
    },
    smtpPort: { label: "Porta", help: "Geralmente 587. Com TLS, use 465." },
    smtpSecure: {
      label: "Usar TLS",
      help: "Ative para usar a porta 465.",
    },
    smtpUser: {
      label: "Nome de usuário",
      help: "Geralmente é seu endereço de e-mail completo.",
    },
    smtpPass: {
      label: "Senha",
      help: "O Gmail e a maioria dos grandes provedores exigem uma senha de app neste campo.",
    },
    smtpFromEmail: {
      label: "Endereço do remetente",
      help: "Os e-mails sairão deste endereço.",
    },
    smtpFromName: {
      label: "Nome do remetente",
      help: "Nome que aparece como remetente. Pode ser o nome da sua instância.",
    },
    stripeSecret: {
      label: "Chave secreta",
      help: "Começa com sk_. Você também pode usar chaves de teste.",
    },
    stripePublishable: {
      label: "Chave publicável",
      help: "Começa com pk_.",
    },
    stripeWebhook: {
      label: "Segredo de assinatura do webhook",
      help: "Começa com whsec_. Confirma que as notificações de pagamento chegaram à instância.",
    },
    storageType: {
      label: "Onde guardar os arquivos",
      help: "Arquivos enviados, imagens e áudios das suas conversas.",
      optionFilesystem: "Nesta máquina",
      optionS3: "Armazenamento compatível com S3",
    },
    s3Endpoint: {
      label: "URL do endpoint",
      help: "Endpoint S3 do seu provedor, como https://s3.amazonaws.com.",
    },
    s3Region: {
      label: "Região",
      help: "Por exemplo, us-east-1. Alguns provedores aceitam auto.",
    },
    s3Bucket: { label: "Bucket", help: "O bucket já deve existir." },
    s3AccessKey: {
      label: "ID da chave de acesso",
      help: "Consulte a página de chaves de acesso do seu provedor de armazenamento.",
    },
    s3SecretKey: {
      label: "Chave de acesso secreta",
      help: "Você só vê este valor uma vez, ao criar a chave de acesso.",
    },
    s3PublicUrl: {
      label: "URL pública",
      help: "Opcional. Use o endereço de uma CDN ou de um bucket público para os links dos arquivos.",
    },
  },
  extras: {
    title: "Configurações opcionais",
    body: "Você já pode conversar sem configurar estes serviços. Volte quando precisar deles.",
    configured: "Configurado",
    finish: "Concluir configuração",
    skipFinish: "Pular e concluir",
    errors: {
      s3Incomplete:
        "Para usar o armazenamento S3, informe o endpoint, a região, o bucket e as duas chaves.",
    },
    sections: {
      email: {
        title: "E-mail",
        body: "Envie confirmações de cadastro e mensagens de redefinição de senha pelo seu servidor SMTP.",
      },
      payments: {
        title: "Pagamentos",
        body: "Venda créditos e assinaturas com o Stripe.",
      },
      storage: {
        title: "Armazenamento de arquivos",
        body: "Os arquivos das conversas ficam nesta máquina se você não escolher o S3.",
      },
    },
  },
  done: {
    title: "Tudo pronto.",
    body: "Sua instância está configurada e sob seu controle.",
    admin: "Acesso de administrador: {{email}}",
    aiUnbottled: "IA: sua conta unbottled.ai",
    aiKeys: "IA: suas chaves de provedores",
    aiClaude: "IA: Claude Code nesta máquina",
    aiNone:
      "Ainda não há IA conectada. Para conversar, adicione um provedor nas configurações de administração.",
    start: "Começar a conversar",
    later:
      "Você pode alterar tudo isso depois nas configurações de administração.",
  },
};
