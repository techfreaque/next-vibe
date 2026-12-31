import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Módulos",
  change: "Alterar módulo",
  description: "Escolha quais módulos ficam disponíveis nesta instalação.",
  loading: "Carregando módulos…",
  enabled: "Ativado",
  disabled: "Desativado",
  locked: "Todos os módulos estão disponíveis nesta instalação.",
  requiredBy: "Usado por {{names}}",
  requires: "Requer {{names}}",
  background:
    "Pagamentos, lançamentos automáticos e tarefas essenciais continuam mesmo com os módulos desativados.",
  changeOn: "Esta ação também ativa {{names}}.",
  changeOff: "Esta ação também desativa {{names}}.",
  apply: "Aplicar alteração",
  cancel: "Cancelar",
  reviewFirst: "Confira os módulos afetados e confirme a alteração.",
  changed: "As configurações dos módulos mudaram. Confira e tente novamente.",
  unavailable: "As configurações dos módulos estão indisponíveis.",
  denied:
    "O módulo {{module}} está desativado. Um administrador pode ativá-lo em Configurações > Módulos.",
  signInRequired: "Entre na sua conta para usar isto.",
  preview: "Revisar alteração",
  back: "Voltar",
  continue: "Continuar",
  skip: "Pular por enquanto",
  retry: "Tentar novamente",
  modules: {
    website: {
      name: "Site",
      description:
        "Páginas públicas, cadastro e uso sem conta. Desativado, todo endereço leva ao login e você cria os usuários.",
    },
    creditSales: {
      name: "Venda de créditos",
      description:
        "Todos veem preços e planos e compram créditos. Desativada, cada um usa os limites que você define e pede mais a você.",
    },
    invoicing: {
      name: "Clientes e faturas",
      description:
        "A emissão recorrente de faturas e os lembretes de pagamento continuam.",
    },
    purchasing: {
      name: "Compras e despesas",
      description: "Registre compras, faturas de fornecedores e despesas.",
    },
    accounting: {
      name: "Contabilidade e tributos",
      description: "Cuide da contabilidade e prepare declarações fiscais.",
    },
    bank: {
      name: "Banco",
      description: "Importe e concilie transações bancárias.",
    },
    stock: {
      name: "Estoque e produtos",
      description: "Gerencie produtos e acompanhe o estoque.",
    },
    pointOfSale: {
      name: "Ponto de venda",
      description: "Receba pagamentos e registre vendas no caixa.",
    },
    projects: {
      name: "Projetos",
      description: "Planeje projetos e registre horas de trabalho.",
    },
    people: {
      name: "Equipe",
      description: "Gerencie funcionários, folgas e escalas.",
    },
    assets: {
      name: "Ativos",
      description: "Acompanhe ativos e depreciação.",
    },
    sales: {
      name: "Vendas e contratos",
      description: "Acompanhe oportunidades de venda e contratos.",
    },
    marketing: {
      name: "Potenciais clientes e indicações",
      description:
        "Mantenha contato com potenciais clientes e recompense indicações.",
    },
    newsletter: {
      name: "Newsletter",
      description:
        "Newsletters e séries de e-mails, com inscrição e cancelamento.",
    },
    support: {
      name: "Suporte e e-mail",
      description:
        "Atenda chamados e gerencie caixas de entrada compartilhadas.",
    },
    documents: {
      name: "Documentos",
      description: "Guarde e encontre documentos da empresa.",
    },
    ai: {
      name: "Chat com IA",
      description: "Converse com a IA e crie conteúdo multimídia.",
    },
    reports: {
      name: "Relatórios",
      description: "Acompanhe orçamentos e resultados do negócio.",
    },
    browser: {
      name: "Controle do navegador",
      description:
        "A IA abre páginas em um navegador real, clica e preenche formulários.",
      danger:
        "Ela age com todos os logins salvos nesse navegador. Só administradores podem usar.",
    },
    desktop: {
      name: "Controle do computador",
      description:
        "A IA vê a tela deste computador e usa o mouse e o teclado dele.",
      danger:
        "Ela pode abrir, ler e alterar tudo neste computador, que precisa ter uma tela. Só administradores podem usar.",
    },
    vibewerkCloud: {
      name: "Vibewerk Cloud",
      description:
        "Pedidos e instalações do Vibewerk Cloud. Só no site do Vibewerk.",
    },
  },
};
