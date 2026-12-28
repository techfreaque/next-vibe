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
    confirm: "Repita a senha",
    save: "Salvar e continuar",
    errors: {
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
