import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Peringatan",
  description:
    "Apa yang bermasalah sekarang, sebabnya, dan apa yang harus dilakukan. Kasus yang selesai tetap ada di sini beserta riwayatnya.",
  empty: "Tidak ada peringatan",
  fields: {
    state: "Status",
    kind: "Topik",
    id: "ID kasus",
    limit: "Jumlah",
  },
  enums: {
    kind: {
      freePool: "Kredit gratis",
    },
    state: {
      open: "Terbuka",
      solved: "Selesai",
    },
    event: {
      opened: "Mulai",
      worse: "Memburuk",
      newCause: "Penyebab baru",
      solved: "Selesai",
    },
  },
  mail: {
    normal: "biasanya: {{value}}",
    cause: "Penyebab paling mungkin",
    steps: "Yang harus dilakukan",
    done: "Sudah dilakukan: {{step}}",
    undo: "Untuk membatalkan: {{how}}",
    ifNothing: "Jika tidak ada yang bertindak",
    next: "Email berikutnya",
    nextOpen: "Hanya jika memburuk, ada penyebab baru, atau kasusnya selesai.",
    nextSolved: "Tidak ada. Kasus ini ditutup.",
  },
  widget: {
    history: "Riwayat",
    details: "Detail",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Salah satu filter berisi nilai yang tidak ada.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Peringatan tidak dapat dimuat. Coba lagi.",
    },
    access: {
      title: "Tidak ada akses",
      description: "Hanya administrator yang dapat melihat peringatan.",
    },
    server: {
      title: "Peringatan tidak dapat dimuat",
      description: "Coba lagi sebentar lagi.",
    },
  },
};
