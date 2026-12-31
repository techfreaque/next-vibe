import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Configure {{appName}}",
    description: "Configuração inicial da instância hospedada por você.",
  },
  stepOf: "Etapa {{current}} de {{total}}",
  back: "Voltar",
  continue: "Continuar",
  getKey: "Obter uma chave",
  restart: {
    title: "Aplicando suas configurações",
    reload: "Recarregar página",
  },
  welcome: {
    title: "Sua instância está no ar.",
    inProgress:
      "A configuração desta instância já começou. Entre como administrador para concluir.",
    start: "Iniciar configuração",
    signIn: "Entrar como administrador",
  },
  readOnly: {
    title: "Configurações disponíveis só para leitura",
    body: "Esta instância usa as configurações do ambiente de implantação. Altere os valores nesse ambiente e reinicie o servidor.",
  },
  admin: {
    title: "Criar o administrador",
    shippedPassword:
      "Esta instalação ainda usava a senha de fábrica. Qualquer pessoa pode encontrá-la, por isso ela não vale mais. Defina a sua e continue. Seus dados ficam como estão.",
    body: "Esta conta gerencia toda a instalação. Escolha seu próprio e-mail e sua própria senha.",
    code: "Código de uso único",
    codeHint:
      "Ele está no log do servidor, junto com o link para esta página. Muda a cada inicialização.",
    email: "E-mail",
    password: "Senha",
    confirm: "Repita a senha",
    save: "Salvar e continuar",
    saving: "Criando a conta",
    created: "Administrador criado",
    log: "Esta instalação ainda não tem dono. Código de uso único: {{code}} Crie o administrador aqui: {{url}}",
    errors: {
      code: "O código está errado. Copie-o do log do servidor.",
      newCode:
        "Tentativas demais. O log do servidor agora mostra um código novo.",
      emailTaken: "Outra conta já usa este e-mail. Escolha outro.",
      closed:
        "Esta instalação já tem um administrador. Entre com a conta dele.",
      failed:
        "Não foi possível criar a conta. O motivo está no log do servidor.",
      email: "Informe um endereço de e-mail válido.",
      passwordShort: "Use pelo menos 8 caracteres.",
      passwordDefault: "Crie uma senha diferente da senha padrão.",
      mismatch: "As senhas não coincidem.",
    },
  },
  extras: {
    skipFinish: "Pular e concluir",
    finish: "Concluir configuração",
    errors: {
      s3Incomplete:
        "Para usar o armazenamento S3, informe o endpoint, a região, o bucket e as duas chaves.",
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
