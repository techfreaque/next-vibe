import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Klien tanpa antarmuka",
    titleShort: "headless",
    description: "Jalankan klien koneksi jarak jauh tanpa antarmuka",
    form: {
      title: "Klien tanpa antarmuka",
      description:
        "Buka koneksi reverse-WS dan mulai layanan eksekusi alat. Berjalan tanpa server web.",
    },
    fields: {
      computerName: {
        title: "Nama komputer",
        description: "Pengenal komputer ini (bawaan: nama host sistem operasi)",
      },
      remoteUrl: {
        title: "URL instans jarak jauh",
        description: "URL instans cloud tujuan koneksi",
      },
      leadId: {
        title: "ID prospek",
        description: "UUID prospek Anda di instans jarak jauh",
      },
      token: { title: "Token", description: "Token autentikasi koneksi" },
      output: { title: "Keluaran" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Masukan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Kesalahan jaringan",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Belum terautentikasi",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      server: { title: "Kesalahan server", description: "Kesalahan server" },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Kesalahan tidak diketahui",
      },
      conflict: { title: "Konflik", description: "Konflik" },
      migrationFailed: "Migrasi gagal",
      migrationError: "Kesalahan migrasi",
    },
    success: {
      title: "Klien tanpa antarmuka sudah berjalan",
      description:
        "Koneksi reverse-WS sudah terbuka. Menunggu permintaan untuk menjalankan alat.",
    },
  },
};
