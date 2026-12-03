import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Langganan",
    company: "Perusahaan",
    get: "Lihat",
  },
  view: {
    empty: "Pemilik belum berlangganan",
    emptyHelp: "Belum ada langganan di akun Anda.",
    status: "Status",
    interval: "Interval penagihan",
    periodStart: "Periode ini dimulai",
    periodEnd: "Periode ini berakhir",
    unavailable: "Tidak tercatat",
    provider: "Penyedia pembayaran",
    cancellation: "Pembatalan",
    endOfPeriod: "Pada akhir periode",
    scheduled: "Pembatalan terjadwal",
    canceled: "Dibatalkan pada",
    ended: "Berakhir pada",
    open: "Buka detail langganan",
    list: "Kembali ke daftar langganan",
  },
  get: {
    title: "Langganan pemilik",
    titleShort: "Langganan pemilik",
    description: "Lihat langganan milik pemilik perusahaan.",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang ingin diperiksa langganannya",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID perusahaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat langganan perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya akses ke langganan perusahaan ini",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi lalu coba lagi",
      },
      notFound: {
        title: "Langganan tidak ditemukan",
        description: "Perusahaan ini belum berlangganan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Langganan dimuat",
      description: "Langganan perusahaan sudah dimuat",
    },
  },
};
