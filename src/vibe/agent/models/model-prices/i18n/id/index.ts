import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agen",

  get: {
    title: "Perbarui semua harga model",
    titleShort: "Perbarui harga",
    description:
      "Ambil harga terbaru dari penyedia dan tampilkan usulan perubahan katalog. Jalankan dengan --write di CLI lokal untuk menerapkannya.",
    form: {
      title: "Pembaruan harga model",
      write: "Tulis perubahan ke file sumber",
    },
    response: {
      diff: "Diff kode sumber",
      summary: {
        status: "Status",
        notConfigured:
          "Perbandingan harga dilewati karena kunci API penyedia belum dikonfigurasi.",
        title: "Ringkasan pembaruan",
        totalProviders: "Penyedia yang diperiksa",
        totalModels: "Total model",
        modelsUpdated: "Usulan perubahan",
        fileUpdated: "File diperbarui",
      },
      updates: {
        title: "Model yang diperbarui",
        model: {
          modelId: "ID model",
          name: "Nama model",
          provider: "Penyedia",
          field: "Kolom harga",
          value: "Nilai baru",
          source: "Sumber harga",
        },
      },
      failures: {
        title: "Harga gagal diambil",
        model: {
          modelId: "ID model",
          provider: "Penyedia",
          reason: "Alasan",
        },
      },
      providerResults: {
        title: "Hasil per penyedia",
        model: {
          provider: "Penyedia",
          modelsFound: "Model ditemukan",
          modelsUpdated: "Diperbarui",
          error: "Kesalahan",
        },
      },
    },
    errors: {
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui harga model",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke API harga",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
        // `title` doubles as the generic errorTypes label - detail lives here so
        // no raw placeholder leaks into those labels.
        detail: "Kesalahan tidak dikenal ({{error}})",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melakukan tindakan ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke sumber daya ini ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memproses permintaan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description:
        "Harga dari penyedia berhasil diambil dan dibandingkan dengan katalog.",
    },
  },
  tags: {
    models: "Model",
  },
  updateAllModelPrices: {
    name: "Perbarui semua harga model",
    description:
      "Tampilkan diff kode sumber berdasarkan harga terbaru dari penyedia untuk ditinjau.",
  },
};
