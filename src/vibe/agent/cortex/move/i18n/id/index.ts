import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Pindahkan",
    titleShort: "Pindahkan file",
    description: "Pindahkan atau ganti nama file maupun folder.",
    dynamicTitle: "{{from}} → {{to}}",
    plannedTitle: "Pindahkan {{from}} → {{to}}",
    status: {
      loading: "Memindahkan…",
      done: "Dipindahkan",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      from: {
        label: "Dari",
        description: "Path saat ini",
      },
      to: {
        label: "Ke",
        description: "Path baru",
      },
    },
    submitButton: {
      label: "Pindahkan",
      loadingText: "Memindahkan…",
    },
    response: {
      from: { content: "Dari" },
      to: { content: "Ke" },
      nodesAffected: { text: "Dipindahkan" },
    },
    errors: {
      validation: {
        title: "Input tidak valid",
        description: "Periksa kedua path",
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
        title: "Akses ditolak",
        description: "Item ini tidak dapat dipindahkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada file atau folder di path asal",
      },
      server: { title: "Kesalahan server", description: "Terjadi kesalahan" },
      unknown: { title: "Kesalahan", description: "Terjadi kesalahan" },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Diblokir",
        description: "Sudah ada file atau folder di tujuan",
      },
    },
    success: {
      title: "Dipindahkan",
      description: "Selesai",
    },
  },
};
