import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    title: "Tampilkan struktur folder",
    titleShort: "Struktur berkas",
    description:
      "Lihat struktur folder secara lengkap. Untuk jalur /ssh/, lihat daftar mesin dan ringkasan titik mount. Jelajahi isinya lebih jauh dengan cortex-list atau cortex-exec.",
    dynamicTitle: "Struktur {{path}}",
    status: {
      loading: "Memindai…",
      done: "Pemindaian selesai",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      path: {
        label: "Jalur",
        description: "Jalur awal (bawaan: root)",
      },
      depth: {
        label: "Kedalaman",
        description: "Jumlah tingkat yang akan ditampilkan",
      },
    },
    submitButton: {
      label: "Tampilkan struktur folder",
      loadingText: "Memuat…",
    },
    response: {
      coverage: { content: "Dibaca di percakapan ini" },
      tree: { content: "Struktur folder" },
      totalFiles: { text: "Berkas" },
      totalDirs: { text: "Folder" },
      complete: {
        text: "Lengkap",
        partial: "Hanya berkas terbaru yang ditampilkan",
      },
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Periksa jalur dan kedalaman",
      },
      network: {
        title: "Tidak terhubung",
        description: "Server tidak dapat dijangkau",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Anda tidak memiliki izin untuk melihatnya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder tidak ditemukan",
      },
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: { title: "Konflik", description: "Coba lagi" },
    },
    success: {
      title: "Struktur folder",
      description: "Struktur folder sudah tersedia",
    },
  },
};
