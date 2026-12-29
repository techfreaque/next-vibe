import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Cari",
    titleShort: "Cari file",
    description:
      "Cari file berdasarkan nama, chat berdasarkan judul, serta dokumen, memori, dan skill berdasarkan teks. Pencarian juga mencakup pesan yang menyertai unggahan dan teks di dalam file dengan format yang didukung.",
    dynamicTitle: "Cari: {{query}}",
    status: {
      loading: "Mencari…",
      done: "Ditemukan",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      query: {
        label: "Cari",
        description: "Kata atau frasa yang dicari",
      },
      path: {
        label: "Dalam folder",
        description: "Batasi pencarian ke folder ini (bawaan: semua folder)",
      },
      maxResults: {
        label: "Batas hasil",
        description: "Jumlah hasil (bawaan: 20)",
      },
    },
    submitButton: {
      label: "Cari",
      loadingText: "Mencari…",
    },
    noResults: "Tidak ada hasil",
    response: {
      coverage: { content: "Dibaca di percakapan ini" },
      query: { content: "Kata pencarian" },
      results: {
        path: { content: "Lokasi" },
        name: { content: "Nama" },
        nodeType: { text: "Jenis" },
        excerpt: { content: "Kecocokan" },
        score: { text: "Skor" },
        match: { text: "Kecocokan" },
        updatedAt: { content: "Diperbarui" },
      },
      total: { text: "Ditemukan" },
      complete: {
        text: "Lengkap",
        partial: "Masih ada berkas lain yang cocok",
      },
      searchMode: { text: "Mode pencarian" },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa teks pencarian",
      },
      network: { title: "Luring", description: "Gagal menghubungi server" },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Tidak bisa mencari di sini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder tidak ditemukan",
      },
      server: { title: "Kesalahan server", description: "Terjadi gangguan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: { title: "Konflik", description: "Coba lagi" },
    },
    success: {
      title: "Selesai",
      description: "Pencarian selesai",
    },
  },
};
