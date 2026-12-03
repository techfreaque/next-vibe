import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    group: {
      uncensoredAi: "Uncensored.ai (Uncensored LM)",
      zai: "Z.AI (GLM)",
      moonshot: "Moonshot (Kimi)",
      deepseek: "DeepSeek",
      venice: "Venice",
      xai: "xAI (Grok)",
      anthropic: "Anthropic (Claude)",
      openai: "OpenAI (GPT)",
      google: "Google (Gemini)",
      otherChat: "Model chat lainnya",
      image: "Pembuatan gambar",
      video: "Pembuatan video",
      music: "Pembuatan musik",
      voice: "Suara (TTS + STT)",
      tools: "Alat (pencarian, pengambilan data, memori)",
      unattributed: "Tanpa kategori",
    },
  },
  post: {
    titleShort: "Pemakaian per model",
    title: "Pemakaian kredit per keluarga model",
    description:
      "Lihat kredit yang terpakai per interval untuk satu kelompok: model chat menurut pengembang (Uncensored LM, GLM, Kimi, DeepSeek, Venice, Grok, Claude, GPT, Gemini, lainnya), gambar, video, musik, suara, atau alat. Jumlah pemakaian semua kelompok sama dengan total pemakaian keseluruhan. Satuannya kredit.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Interval waktu perhitungan",
      },
      range: { label: "Rentang", description: "Rentang waktu yang ditelusuri" },
      lookback: {
        label: "Data sebelum rentang",
        description: "Jumlah interval tambahan sebelum awal rentang",
      },
      group: {
        label: "Kelompok",
        description:
          "Keluarga model (model chat menurut pengembang) atau kelompok media dan alat yang dihitung",
      },
      result: {
        label: "Kredit terpakai",
        description: "Deret waktu keluaran",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Deret berhasil dihitung",
      description: "Deret waktu tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: { title: "Kesalahan server", description: "Kueri gagal" },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
