import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Pilih endpoint…",
    searchEndpoints: "Cari endpoint…",
    value: "{{value}}",
  },
  unreadValue: "Alat ini tidak menerima nilai ini.",
  uncheckedValue:
    "Alat ini berjalan di instance lain. Hanya instance itu yang tahu apakah nilai ini diterima.",
  errors: {
    rawResponseOnly:
      "{{toolName}} menjawab dengan aliran data atau berkas dan tidak bisa dijalankan sebagai panggilan alat. Kirim permintaan ke {{path}}.",
    toolCatalogMiss:
      "Alat “{{toolName}}” tidak ditemukan. Gunakan {{toolHelp}} untuk menemukan nama alat yang terdaftar, lalu coba lagi.",
    toolCatalogMissWithTools:
      "Tidak ada alat bernama “{{toolName}}”. Yang bisa dipakai: {{tools}}. Cari alat lain dengan {{toolHelp}}.",
    toolCatalogMissWithoutDiscovery: "Tidak ada alat bernama “{{toolName}}”.",
    toolCatalogMissWithAvailableTools:
      "Tidak ada alat bernama “{{toolName}}”. Yang bisa dipakai: {{tools}}.",
    toolCatalogMissWithArguments:
      "Isi toolName hanya dengan nama terdaftar yang persis. Masukkan argumen sebagai objek JSON di input. Gunakan {{toolHelp}} jika perlu mencari nama dan kolomnya.",
    toolCatalogMissReadAlias:
      "Alat “{{toolName}}” tidak ditemukan. Alat baca yang terdaftar adalah “{{suggestedTool}}”.",
    toolCatalogMissGluedAlias:
      "Alat “{{toolName}}” tidak ditemukan. Namanya diawali alat terdaftar “{{suggestedTool}}” lalu ada teks tambahan. Panggil “{{suggestedTool}}”.",
    unknownInputKeys: {
      noneReached:
        "{{toolName}} tidak menerima satu pun argumen yang diharapkan. Tidak dikenal: {{unknownKeys}}. Diharapkan: {{expectedKeys}}.",
      dropped:
        "{{error}} Argumen yang tidak dikenal diabaikan: {{unknownKeys}}. Diharapkan: {{expectedKeys}}.",
    },
  },
};
