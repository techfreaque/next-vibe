import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Histórias importadas",
  description:
    "Acompanhe a indexação, pesquise passagens e veja sugestões para o cânone de histórias importadas.",
  uploadDescription:
    "Escolha um ficheiro Markdown ou de texto UTF-8 até 1 MiB. Introduza o nome com a extensão.",
  indexDescription:
    "Indexe o próximo lote de passagens. Pode retomar nos ficheiros de conhecimento do projeto.",
  fields: {
    folder: "Pasta do projeto",
    file: "Ficheiro da história",
    name: "Nome do ficheiro com extensão",
    page: "Página",
    query: "Pesquisar passagens",
    indexed: "Passagens já indexadas",
  },
  errors: {
    invalid:
      "O arquivo não tem texto legível. Escolha um arquivo UTF-8 com texto, de até 1 MiB.",
    invalidName:
      "O nome precisa terminar em .md, .markdown ou .txt. Não pode começar com ponto nem ter aspas, barras ou dois pontos seguidos.",
    denied: "Precisa de permissão para gerir este projeto.",
    missing: "O projeto ou a fonte importada está indisponível.",
    changed:
      "A divisão das passagens mudou. Remova e importe a fonte novamente para reconstruir o índice.",
    failed: "Não foi possível atualizar a importação.",
  },
  ui: {
    saved: "Importação atualizada.",
    back: "Voltar",
    upload: "Importar história",
    saving: "A guardar a história…",
    duplicate:
      "Estes bytes já existem no projeto. As passagens indexadas foram reutilizadas.",
    progress: "{{indexed}} de {{total}} passagens indexadas",
    estimate: "Custo estimado da indexação: {{credits}} créditos",
    open: "Ver fonte",
    continue: "Indexar o próximo lote",
    indexing: "A indexar passagens…",
    download: "Descarregar o original",
    passages: "Passagens indexadas",
    suggestions: "Sugestões para o cânone",
    noSuggestions:
      "Não há anotações novas nesta página. Use linhas como Character: Iona: Cuida do farol para propor factos.",
    lines: "Linhas {{first}}–{{last}}",
    current: "Atual: {{value}}",
    proposed: "Sugestão: {{value}}",
    empty: "Ainda não foram importadas histórias.",
    search: "Pesquisar",
    noMatches: "Nenhuma passagem corresponde à pesquisa.",
    previous: "Anterior",
    next: "Seguinte",
  },
};
