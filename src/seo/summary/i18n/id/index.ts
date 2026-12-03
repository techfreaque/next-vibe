import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Permintaan tidak valid",
      description: "Gagal memuat ringkasan publikasi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Gagal memuat ringkasan publikasi.",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Perlu peran admin untuk melihat statistik",
    },
    notFound: {
      title: "Tidak ada data",
      description: "Gagal memuat ringkasan publikasi.",
    },
    server: {
      title: "Ringkasan publikasi",
      description: "Gagal memuat ringkasan publikasi.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Gagal mengakses ringkasan publikasi",
    },
    unknown: {
      title: "Ringkasan publikasi",
      description: "Gagal memuat ringkasan publikasi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bertentangan dengan data saat ini",
    },
  },
  title: "Ringkasan publikasi",
  description:
    "Jumlah topik forum publik dan URL kiriman ke IndexNow yang tersimpan.",
  threads: "Topik forum publik",
  savedUrls: "URL IndexNow tersimpan",
  snapshotOn: "Data per {{date}} (UTC)",
  newestThread: "Topik publik terbaru",
  indexingSnapshot: "Data IndexNow",
  newestOn: "Topik publik terbaru terbit pada {{date}}.",
  noThreads: "Belum ada topik publik.",
  indexingSavedOn:
    "Data IndexNow terakhir disimpan pada {{date}}. Mesin pencari melaporkan status pengindeksan secara terpisah.",
  noIndexingSnapshot:
    "Belum ada kiriman ke IndexNow yang tercatat di instans ini.",
  noIndexingRecordsYet: "Belum ada catatan",
  loading: "Memuat ringkasan publikasi…",
};
