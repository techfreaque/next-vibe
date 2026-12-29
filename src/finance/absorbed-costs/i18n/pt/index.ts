import { translations as analyticsTranslations } from "next-vibe/unified-ui/analytics/i18n/pt";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  ...analyticsTranslations,
  title: "Custo de fornecedor assumido",
  titleShort: "Custo assumido",
  description:
    "O que os fornecedores cobraram por tentativas de geração não debitadas a nenhum utilizador, por dia UTC e fornecedor.",
  tag: "Finanças",
  fields: {
    days: {
      label: "Dias",
      description: "Dias UTC mostrados, hoje incluído (de 1 a 90)",
    },
  },
  response: {
    windowFrom: "De (UTC)",
    windowTo: "Até (UTC)",
    totalAbsorbedUsd: "Assumido",
    totalAttempts: "Tentativas não cobradas",
    sharePct: "Parcela não paga do custo de utilização",
    unsettledAttempts: "A aguardar verificação no registo",
    days: "Por dia e fornecedor",
    waived: "Sem resposta, sem cobrança",
    models: "Modelos envolvidos",
  },
  widget: {
    range: "{{days}} dias",
    loading: "A carregar o custo assumido",
    window: "De {{from}} a {{to}} (UTC)",
    shareHint:
      "Parcela das tentativas não pagas no seu custo somado ao uso coberto pelo registo de créditos. Valores em falta e cobranças dispensadas são contabilizados à parte.",
    unsettledHint:
      "A tarefa de liquidação verifica-as cerca de 2 horas depois de terminarem",
    waivedTotal: "{{amount}} · Pedidos: {{charges}}",
    waiver: {
      nothingDelivered: "Vazia, com falha ou tempo esgotado",
      providerRefusal: "Recusada pelo provedor",
    },
    columns: {
      reason: "Motivo",
      charges: "Pedidos",
      day: "Dia (UTC)",
      provider: "Fornecedor",
      model: "Modelo",
      absorbed: "Assumido",
      attempts: "Tentativas",
      share: "Parte",
    },
    compactWaived: "{{provider}} · {{model}} · Pedidos: {{charges}}",
    compactDay: "{{day}} · {{provider}}",
    compactAttempts: "Tentativas: {{attempts}} · parte: {{share}}",
    empty: {
      title: "Sem custo assumido neste período",
      message:
        "Cada tentativa verificada chegou ao registo de um utilizador, ou ainda não foi registada nenhuma.",
    },
    scope:
      "Assumido: o fornecedor cobrou a tentativa e nenhum lançamento do registo a debitou. Inclui paragens antes do primeiro fragmento, reenvios do guard, trabalhos de mídia falhados e embeddings não cobrados. Valores em USD do fornecedor, antes da nossa margem. Os alertas financeiros e a guarda de margem somam-nos ao registo.",
  },
  success: {
    title: "Custo assumido carregado",
    description: "Tentativas de fornecedor não cobradas por dia e fornecedor",
  },
  errors: {
    validation: {
      title: "Verifique o período",
      description: "Escolha entre 1 e 90 dias.",
    },
    forbidden: {
      title: "É necessário acesso de administrador",
      description: "Só administradores veem os custos de fornecedor.",
    },
    server: {
      title: "Não foi possível carregar o custo de fornecedor assumido",
      description: "Carregue o relatório de novo.",
    },
  },
  figures: {
    absorbed: "Custo de fornecedor que ninguém pagou",
    share: "Parte do custo de fornecedor que ninguém pagou",
    overTime: "Custo de fornecedor não pago ao longo do tempo",
    byModel: "Custo de fornecedor não pago por modelo",
  },
};
