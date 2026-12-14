import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    realtime: "Waktu nyata",
  },
  wsTicket: {
    post: {
      title: "Tiket WebSocket",
      titleShort: "Tiket WS",
      description:
        "Menerbitkan tiket sekali pakai yang berlaku 60 detik, agar browser ini bisa membuka koneksi waktu nyata saat permintaannya tidak membawa cookie.",
      reason: {
        label: "Alasan",
        description: "Mengapa halaman meminta tiket",
      },
      ticket: {
        label: "Tiket",
        description: "Kredensial sekali pakai untuk URL socket",
      },
      expiresInSeconds: {
        label: "Berlaku (detik)",
        description: "Detik sampai tiket kedaluwarsa",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Permintaan tidak valid",
        },
        unauthorized: {
          title: "Tidak diizinkan",
          description: "Perlu login",
        },
        internal: {
          title: "Kesalahan tiket",
          description: "Tiket tidak dapat diterbitkan",
        },
        forbidden: {
          title: "Dilarang",
          description: "Kamu tidak boleh meminta tiket",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tidak ditemukan",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Endpoint tiket tidak dapat dijangkau",
        },
        unknown: {
          title: "Kesalahan tidak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Konflik terdeteksi",
        },
      },
      success: {
        title: "Tiket diterbitkan",
        description: "Tiket socket siap untuk satu koneksi",
      },
    },
  },
};
