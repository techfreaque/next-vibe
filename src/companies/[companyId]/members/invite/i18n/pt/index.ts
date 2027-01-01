import { translations as companyTranslations } from "@/companies/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    companyType: companyTranslations.enums.companyType,
    companyMemberRole: companyTranslations.enums.companyMemberRole,
  },
  tags: {
    companies: "Empresas",
    members: "Membros",
    invite: "Convites",
  },
  post: {
    title: "Dar acesso",
    titleShort: "Dar acesso",
    description:
      "Use o e-mail com que a pessoa entra. Ela ainda não tem conta? Depois de enviar, você recebe o link de cadastro para repassar. Não enviamos nenhum e-mail.",
    companyId: {
      label: "ID da empresa",
      description: "Empresa para a qual você quer convidar a pessoa",
    },
    email: {
      required: "Introduza o e-mail da pessoa, como name@example.com.",
      label: "E-mail da pessoa",
      description: "E-mail vinculado à conta de quem você quer convidar",
      placeholder: "colleague@company.com",
    },
    role: {
      label: "Função",
      description: "Função que o novo membro terá na empresa",
      placeholder: "Selecione uma função",
    },
    errors: {
      validation: {
        title: "Erro de validação",
        description: "Confira o e-mail e tente de novo",
      },
      unauthorized: {
        title: "Entre na sua conta",
        description: "Entre na sua conta para convidar membros",
      },
      forbidden: {
        title: "Acesso negado",
        description:
          "Só proprietários e administradores podem convidar membros",
      },
      conflict: {
        title: "Já faz parte da empresa",
        description:
          "Este endereço já tem acesso. Encontre-o na lista da equipe para alterar as permissões.",
      },
      server: {
        title: "Erro no servidor",
        description: "Algo deu errado. Tente de novo.",
      },
      unknown: {
        title: "Erro desconhecido",
        description: "Ocorreu um erro inesperado",
      },
      network: {
        title: "Erro de rede",
        description: "Confira sua conexão e tente de novo",
      },
      notFound: {
        title: "Usuário não encontrado",
        description: "Nenhuma conta cadastrada com esse e-mail",
      },
      unsavedChanges: {
        title: "Alterações não salvas",
        description: "Você tem alterações que ainda não salvou",
      },
    },
    success: {
      title: "Convite processado",
      description:
        "Se o e-mail tiver conta, essa pessoa já é membro. Ainda não tem conta? Peça que se cadastre com esse e-mail e convide de novo.",
    },
    response: {
      email: "E-mail",
      role: "Função",
    },
    widget: {
      notInTeam: "Ainda sem acesso",
      notInTeamHint:
        "{{email}} ainda não está na equipe. Envie o link para a pessoa. Quando ela se cadastrar com este endereço, dê acesso de novo aqui.",
      copySignup: "Copiar link de cadastro",
      signupCopied: "Link copiado",
      checkAccess: "Verificar acesso",
      granted: "Acesso concedido",
      grantedHint: "{{person}} agora tem acesso à empresa como {{role}}.",
      back: "Voltar à lista de membros",
      invited: "Convite processado",
      invitedHint:
        "Se {{email}} tiver conta, essa pessoa já é membro. Ainda não tem conta? Peça que se cadastre com este e-mail e convide de novo.",
    },
  },
};
