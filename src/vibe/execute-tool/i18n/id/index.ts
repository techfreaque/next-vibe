import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Pilih endpoint…",
    searchEndpoints: "Cari endpoint…",
    value: "{{value}}",
  },
  errors: {
    unknownInputKeys: {
      noneReached:
        "{{toolName}} tidak menerima satu pun argumen yang diharapkan. Tidak dikenal: {{unknownKeys}}. Diharapkan: {{expectedKeys}}.",
      dropped:
        "{{error}} Argumen yang tidak dikenal diabaikan: {{unknownKeys}}. Diharapkan: {{expectedKeys}}.",
    },
  },
};
