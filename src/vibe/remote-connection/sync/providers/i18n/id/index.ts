import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Akun",
  tags: {
    remoteConnection: "Koneksi jarak jauh",
  },
  providers: {
    memories: "Memori",
    documents: "Dokumen",
    skills: "Skill",
    favorites: "Favorit",
    threads: "Percakapan",
  },
  providerDescriptions: {
    memories: "Sinkronkan memori AI Anda di berbagai instans",
    documents: "Sinkronkan koleksi dokumen Anda",
    skills: "Sinkronkan skill dan prompt kustom",
    favorites: "Sinkronkan konfigurasi favorit yang tersimpan",
    threads: "Sinkronkan utas percakapan dan pesan",
  },
  get: {
    title: "Penyedia sinkronisasi",
    titleShort: "Penyedia sinkronisasi",
    description:
      "Tampilkan semua penyedia sinkronisasi yang terdaftar untuk pengaturan koneksi",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: { title: "Kesalahan jaringan", description: "Gagal terhubung" },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu peran admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Belum ada penyedia yang terdaftar",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat daftar penyedia",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
    },
    success: {
      title: "Daftar penyedia dimuat",
      description: "Daftar penyedia sinkronisasi berhasil dimuat",
    },
  },
};
