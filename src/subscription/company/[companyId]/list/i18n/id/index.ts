import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    subscription: "Langganan",
    company: "Perusahaan",
    list: "Daftar",
  },
  get: {
    title: "Langganan pemilik",
    titleShort: "Langganan pemilik",
    description: "Lihat langganan pribadi pemilik perusahaan.",
    companyId: {
      label: "ID perusahaan",
      description: "Perusahaan yang langganannya ingin ditampilkan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID perusahaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat daftar langganan perusahaan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke langganan perusahaan ini",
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
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi Anda, lalu coba lagi",
      },
      notFound: {
        title: "Perusahaan tidak ditemukan",
        description: "Perusahaan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Langganan berhasil dimuat",
      description: "Daftar langganan perusahaan tersedia",
    },
  },
};
