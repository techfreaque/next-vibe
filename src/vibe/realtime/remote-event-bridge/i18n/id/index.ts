import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  tags: {
    remoteSync: "Sinkronisasi jarak jauh",
  },
  remoteEventBridge: {
    post: {
      title: "Penghubung event jarak jauh",
      titleShort: "Penghubung event",
      description:
        "Terima event dari instans lain dan teruskan ke handler onRemoteEvent pada rute tujuan. Instans direct-http memanggilnya lewat HTTP. Koneksi reverse-WS memanggilnya lewat onRemoteEvent.",
      eventName: {
        label: "Nama event",
        description: "Jenis event dalam protokol yang akan diproses",
      },
      leadId: {
        label: "ID lead",
        description: "Identitas instans pengirim yang berlaku lintas instans",
      },
      originInstanceId: {
        label: "Instans asal",
        description:
          "Instans pengirim event. Dipakai untuk mencegah event diteruskan kembali ke asalnya.",
      },
      payload: {
        label: "Payload",
        description:
          "Payload event mentah yang diteruskan dari instans jarak jauh",
      },
      received: {
        label: "Diterima",
        description: "Menunjukkan apakah event diterima dan diproses",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Payload event tidak valid",
        },
        unauthorized: {
          title: "Autentikasi diperlukan",
          description: "Autentikasi diperlukan",
        },
        internal: {
          title: "Kesalahan pemrosesan",
          description: "Terjadi kesalahan saat memproses event",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk mengirim event",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Tujuan tidak ditemukan",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Endpoint penghubung event tidak dapat dijangkau",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Konflik event terdeteksi",
        },
      },
      success: {
        title: "Event diterima",
        description: "Event jarak jauh berhasil diproses",
      },
    },
  },
};
