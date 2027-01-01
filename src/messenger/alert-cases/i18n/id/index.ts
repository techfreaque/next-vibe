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
      payment: "Pembayaran dan penipuan",
      provider: "Penyedia AI",
      finance: "Penjualan dan margin",
      system: "Aplikasi dan server",
      signups: "Pendaftaran dan penyalahgunaan",
      model: "Model AI",
      apiAccess: "Akun API yang dikunci",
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
    note: "Catatan",
    normal: "biasanya: {{value}}",
    cause: "Penyebab paling mungkin",
    causeCounted: "Penyebab",
    steps: "Yang harus dilakukan",
    done: "Sudah dilakukan: {{step}}",
    undo: "Untuk membatalkan: {{how}}",
    ifNothing: "Jika tidak ada yang bertindak",
    next: "Email berikutnya",
    nextOpen: "Hanya jika memburuk, ada penyebab baru, atau kasusnya selesai.",
    nextSolved: "Tidak ada. Kasus ini ditutup.",
  },
  close: {
    title: "Tutup peringatan",
    description:
      "Menutup peringatan setelah kamu memutuskan dan tidak ada lagi yang perlu dilakukan. Catatannya tersimpan di riwayat dan ikut di email terakhir.",
    note: "Apa keputusanmu?",
    notePlaceholder: "Sudah dicek: orang sungguhan, pembayaran tetap.",
    submit: "Tutup peringatan",
    done: "Peringatan ditutup",
    gone: "Peringatan ini tidak ada atau sudah ditutup.",
  },
  check: {
    title: "Periksa peringatan terbuka",
    description:
      "Menutup peringatan yang sudah selesai dan mengirim email yang tertahan.",
    closed: "Ditutup",
    waiting: "Email yang tertahan",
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
