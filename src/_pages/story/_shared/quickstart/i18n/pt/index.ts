import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  requirements: {
    label: "Você precisa de",
    os: "macOS, Linux ou Windows",
    git: "git",
    bun: "Bun 1.4",
  },
  prereqs: {
    step: "Uma vez por máquina",
    title: "Instale git e Bun",
    platformLabel: "Seu sistema",
    gitXcode: "git (Xcode Command Line Tools)",
    gitBrew: "ou com Homebrew",
    gitApt: "git + unzip, Debian / Ubuntu",
    gitDnf: "git + unzip, Fedora",
    gitPacman: "git + unzip, Arch",
    gitWinget: "git",
    bun: "Bun",
    bunWindows: "Bun (PowerShell)",
    check: "Confira: deve mostrar 1.4.x",
    newTerminal:
      "Depois abra um terminal novo, para o git e o bun entrarem no seu PATH.",
  },
  terminal: {
    step: "Depois",
    title: "Rode",
    copyAll: "Copiar tudo",
    copy: "Copiar",
    copied: "Copiado",
    clone: "Baixe o código",
    install: "Abra a pasta next-vibe no terminal e instale",
    dev: "Inicie. Banco de dados, migrações e dados de seed rodam sozinhos.",
    fallback:
      "O shell diz vibe: command not found? Abra um terminal novo ou rode bun run dev.",
    port: "A porta 3000 já está em uso? Inicie em outra: vibe dev --port=4000 e abra localhost:4000.",
    postgres:
      "Padrão: Postgres embutido (PGlite), sem Docker. Quer o Postgres completo? Mude DATABASE_URL nas configurações; o vibe dev sobe ele no Docker na próxima execução.",
  },
  browser: {
    step: "Por fim",
    title: "O resto acontece no navegador",
    open: {
      title: "Abra localhost:3000",
      body: "Clique em Entrar, no canto superior direito.",
    },
    admin: {
      title: "Escolha a conta ADMIN",
      body: "Na caixa Dev Quick Login. O assistente de configuração abre.",
    },
    account: {
      title: "Defina seu login de admin",
      body: "Seu e-mail, sua senha. As chaves de segurança já foram geradas.",
    },
    provider: {
      title: "Escolha sua IA",
      body: "Entre com sua conta unbottled.ai ou cole sua própria chave de provedor. Concluir. Comece a conversar.",
    },
  },
};
