import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Jalankan konfigurasi graf",
    titleShort: "Jalankan konfigurasi",
    description:
      "Jalankan graf langsung dari konfigurasi inline tanpa perlu graf tersimpan",
    fields: {
      config: {
        label: "Konfigurasi graf",
        description: "Konfigurasi graf inline (nodes, edges, trigger)",
      },
      rangeFrom: {
        label: "Dari",
        description: "Awal rentang (tanggal-waktu ISO)",
      },
      rangeTo: {
        label: "Sampai",
        description: "Akhir rentang (tanggal-waktu ISO)",
      },
    },
    response: {
      nodeCount: "Node dijalankan",
      errorCount: "Kesalahan",
      errors: "Detail kesalahan",
    },
    success: {
      title: "Konfigurasi dijalankan",
      description: "Konfigurasi graf berhasil dijalankan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Eksekusi graf gagal",
        detail: "Eksekusi graf gagal: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Konfigurasi graf atau parameter tidak valid",
        detail: "Konfigurasi graf tidak valid: {{error}}",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik sumber daya",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
