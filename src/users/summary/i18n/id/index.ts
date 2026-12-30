import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    validation: {
      title: "Permintaan statistik tidak valid",
      description: "Periksa periode dan tanggal yang dipilih",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat statistik",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat melihat statistik",
    },
    notFound: {
      title: "Tidak ada data",
      description: "Tidak ada data untuk periode ini",
    },
    server: {
      title: "Statistik gagal dihitung",
      description: "Server gagal menghitung statistik pengguna",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gagal terhubung ke server",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Terjadi kesalahan saat menghitung statistik",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Masih ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik data",
      description: "Permintaan bertentangan dengan data saat ini",
    },
  },
  title: "Ringkasan akun",
  description:
    "Pantau pendaftaran pelanggan dan verifikasi email. Ringkasan ini tidak mencakup akun staf dan akun uji coba.",
  accounts: "Akun pelanggan",
  signupsInPeriod: "Akun baru",
  reviewAccounts: "Tinjau akun",
  pendingVerification: "Akun baru yang menunggu verifikasi",
  signups: "Akun baru dalam 7 hari",
  verified: "Email terverifikasi",
  unverified: "Email belum terverifikasi",
  reviewUnverified: "Akun baru yang belum memverifikasi email ({{count}})",
  attention: "Perlu ditinjau",
  clear: "Semua akun baru sudah memverifikasi email.",
  unavailable: "Status verifikasi tidak tersedia.",
  recent: "Aktivitas terbaru",
  loading: "Memuat ringkasan akun…",
};
