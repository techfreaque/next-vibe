import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Conta",
  title: "Confirme seu e-mail",
  titleShort: "Confirmar e-mail",
  description:
    "Confirme seu e-mail com o link que enviamos. Para reenviar o link, faça a solicitação sem token.",
  tag: "confirmar e-mail",
  token: {
    label: "Token de confirmação",
    description:
      "Use o token do link no e-mail de confirmação. Deixe em branco para reenviar o e-mail.",
    placeholder: "Token do e-mail",
  },
  response: {
    verified: "Confirmado",
    message: "Status",
    email: "E-mail",
    emailChanged: "E-mail alterado",
  },
  widget: {
    heroTitle: "Confirme seu e-mail",
    heroDescription: "Confirme seu endereço com um clique.",
    confirmButton: "Confirmar meu e-mail",
    confirming: "Confirmando...",
    doneTitle: "E-mail confirmado",
    doneDescription: "Pronto, seu endereço está confirmado.",
    resend: "Enviar um novo link",
    continue: "Continuar",
    changedTitle: "E-mail alterado",
    changedDescription:
      "Agora você entra com {{email}}. O endereço antigo saiu da sua conta.",
  },
  accountChallenge: {
    settings: "Configurações da conta",
    prompt:
      "Digite o código de seis dígitos que enviamos para {{email}}. Ele vale por 30 minutos. Você também pode confirmar pelo link do e-mail e entrar de novo.",
    mail: "Confirme este e-mail pelo link abaixo. Se estiver entrando na conta, você também pode digitar este código em até 30 minutos.",
    notice:
      "Confirme seu endereço {{email}}. Enquanto isso, você pode continuar usando sua conta.",
    undeliverable:
      "Não conseguimos entregar o e-mail para {{email}}. Se já entrou na conta, confira o endereço nas configurações. Você também pode falar com o suporte.",
    invalid:
      "O código está incorreto ou expirou. Confira o e-mail mais recente ou peça outro código.",
    paced:
      "Seu provedor de e-mail está recebendo muitas mensagens nossas agora. Tente de novo em um minuto.",
    cooldown: "Espere cinco minutos antes de pedir outro e-mail.",
    dismiss: "Dispensar",
  },
  creditsPrompt: {
    titleCredits:
      "Confirme seu e-mail e receba até {{count}} créditos grátis por mês",
    descriptionCredits: "Abra o link que enviamos. Não chegou? Peça outro.",
    title: "Confirmar meu e-mail",
    description:
      "Abra o link que enviamos por e-mail e confira os créditos disponíveis.",
    resend: "Reenviar link",
    sending: "Enviando...",
    sent: "Enviamos o link para {{email}}. Confira também a pasta de spam.",
  },
  email: {
    subject: "Confirme seu e-mail para {{appName}}",
    title: "Confirme seu e-mail",
    previewText: "Confirme seu e-mail para terminar de configurar a conta.",
    greeting: "Oi, {{name}}!",
    body: "Depois de confirmar o e-mail, você pode usar até {{credits}} créditos gratuitos por mês. Não precisa de cartão.",
    newsletter:
      "Este link também confirma sua inscrição na newsletter. Depois de entrar, você pode conferir se sua conta recebeu o bônus.",
    button: "Confirmar meu e-mail",
    reminder: {
      subject: "Seu e-mail ainda precisa de confirmação",
      previewText: "Use o link para confirmar seu endereço de e-mail.",
      body: "Use o link abaixo para verificar sua conta em {{appName}}. Depois, entre para conferir os créditos disponíveis.",
    },
    expiry:
      "O link vale por {{days}} dias. Se você não criou uma conta, ignore este e-mail.",
    signoff: "Equipe da {{appName}}",
  },
  changedNotice: {
    subject: "O e-mail da sua conta {{appName}} foi trocado",
    title: "Seu endereço de e-mail foi trocado",
    previewText: "Sua conta {{appName}} não usa mais este endereço.",
    greeting: "Oi, {{name}}!",
    body: "Sua conta {{appName}} agora usa {{email}}. Não dá mais para entrar com {{oldEmail}}, e os e-mails sobre a conta vão para o novo endereço.",
    notYouTitle: "Não foi você?",
    notYou:
      "Outra pessoa pode ter entrado na sua conta. Responda a este e-mail ou fale agora com o nosso suporte para verificarmos a troca e protegermos sua conta.",
    button: "Falar com o suporte",
    signoff: "Equipe do {{appName}}",
  },
  emailTemplates: {
    name: "Confirmação de e-mail",
    description:
      "E-mail para confirmar o endereço após criar a conta ou sob solicitação",
    category: "Conta",
  },
  errors: {
    emailTaken:
      "Outra conta já usa este endereço. Seu e-mail continua o mesmo.",
    invalidToken:
      "O link de confirmação é inválido ou expirou. Peça outro nas configurações.",
    userNotFound: "Conta não encontrada.",
    failed: "Não foi possível confirmar o e-mail.",
    needLogin: "Entre para reenviar o e-mail de confirmação.",
    validation: {
      title: "Erro de validação",
      description: "Confira os dados e tente novamente",
    },
    unauthorized: {
      title: "Acesso não autorizado",
      description: "Entre para reenviar o e-mail de confirmação",
    },
    server: {
      title: "Erro no servidor",
      description: "Um erro no servidor impediu a confirmação",
    },
    unknown: {
      title: "Erro desconhecido",
      description: "Ocorreu um erro inesperado",
    },
    network: {
      title: "Erro de rede",
      description: "A conexão com a rede falhou",
    },
    forbidden: {
      title: "Acesso negado",
      description: "Você precisa de permissão para fazer isso",
    },
    notFound: {
      title: "Não encontrado",
      description: "Não foi possível encontrar a conta",
    },
    unsavedChanges: {
      title: "Alterações não salvas",
      description: "Você tem alterações não salvas",
    },
    conflict: {
      title: "Conflito",
      description: "Ocorreu um conflito",
    },
  },
  success: {
    title: "Pronto",
    description: "A confirmação do e-mail foi atualizada",
    verified: "Seu e-mail está confirmado.",
    alreadyVerified: "Seu e-mail já estava confirmado.",
    emailChanged: "Pronto. Seu e-mail agora é {{email}}.",
    sent: "Enviamos o e-mail de confirmação. Confira sua caixa de entrada.",
  },
};
