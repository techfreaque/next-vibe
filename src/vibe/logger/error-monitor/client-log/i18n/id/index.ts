import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",

  enums: {
    level: {
      error: "Kesalahan",
      warn: "Peringatan",
    },
  },

  post: {
    title: "Laporkan kesalahan klien",
    titleShort: "Catat kesalahan",
    description: "Simpan kesalahan atau peringatan browser ke log kesalahan.",
    tags: {
      monitoring: "Pemantauan",
    },
    fields: {
      level: {
        label: "Level",
        description: "Level log: error atau warn",
      },
      message: {
        label: "Pesan",
        description: "Pesan kesalahan",
        placeholder: "Terjadi kesalahan",
      },
      metadata: {
        label: "Metadata",
        description: "Konteks terstruktur tambahan",
      },
    },
    response: {
      ok: {
        title: "Diterima",
      },
      notice: {
        title: "Pemberitahuan untuk pengguna",
      },
      noticeClose: {
        title: "Teks tombol tutup",
      },
    },
    changedFile: {
      text: "Sesuatu di jaringan Anda mengubah salah satu file halaman ini, jadi sebagian halaman tidak berfungsi. Penyebabnya bisa filter konten, antivirus, VPN, atau pemblokir iklan. Matikan untuk situs ini atau ganti jaringan, lalu muat ulang halaman.",
      close: "Tutup",
    },
    success: {
      title: "Tercatat",
      description: "Kesalahan klien berhasil disimpan",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyimpan log kesalahan",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tidak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        titleChanges: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
  },
};
