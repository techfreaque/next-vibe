import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Jalankan graf",
    titleShort: "Jalankan graf",
    description: "Jalankan graf kapan saja secara manual",
    fields: {
      id: { label: "ID graf", description: "UUID graf" },
      rangeFrom: {
        label: "Dari",
        description: "Tanggal awal rentang (format ISO)",
      },
      rangeTo: {
        label: "Sampai",
        description: "Tanggal akhir rentang (format ISO)",
      },
    },
    response: {
      nodeCount: "Node dijalankan",
      errorCount: "Kesalahan",
    },
    widget: {
      nodesExecuted: "Node dijalankan",
      errors: "Kesalahan",
      errorDetails: "Detail kesalahan",
      nodeLabel: "Node",
    },
    success: {
      title: "Graf dijalankan",
      description: "Graf berhasil dijalankan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: {
        title: "Kesalahan server",
        description: "Graf gagal dijalankan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Graf tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik sumber daya" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan gagal karena gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};
