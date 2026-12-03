import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  page: {
    welcome: "Boas-vindas ao {{appName}}",
    description: "Idioma e região:",
    locale: {
      title: "Idioma e região atuais",
      description:
        "Esta página demonstra como o app se adapta ao idioma e à região",
    },
    features: {
      title: "Recursos da plataforma",
      description: "A plataforma funciona em vários ambientes",
      unified: {
        title: "Uma base para vários ambientes",
        description:
          "O mesmo código serve para web, apps nativos, CLI e ferramentas que a IA pode chamar",
      },
      types: {
        title: "Segurança de tipos",
        description:
          "Suporte completo a TypeScript com verificação estrita de tipos em todas as plataformas",
      },
      async: {
        title: "Suporte a operações assíncronas",
        description:
          "Componentes de servidor com carregamento assíncrono de dados",
      },
    },
    links: {
      chat: "Ir para o chat",
      help: "Ajuda",
      about: "Sobre nós",
      story: "Nossa história",
      designTest: "Teste de design",
    },
    status: {
      title: "Status da plataforma",
      platform: "Plataforma",
      universal: "Universal",
      routing: "Roteamento",
      filebased: "Por arquivos",
      styling: "Estilos",
      nativewind: "NativeWind",
    },
  },
};
