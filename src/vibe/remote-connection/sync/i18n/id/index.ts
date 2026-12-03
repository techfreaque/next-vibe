import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",
  tags: {
    remoteSync: "Sinkronisasi jarak jauh",
  },
  taskSync: {
    post: {
      title: "Sinkronisasi jarak jauh",
      titleShort: "Sinkronisasi",
      description:
        "Sinkronisasi dua arah berbasis kursor antar instans. Mengirim kursor lokal dan hanya menerima data yang lebih baru.",
      instanceId: {
        label: "Nama instans",
        description: "Pengenal instans pemanggil",
      },
      syncCursors: {
        label: "Kursor sinkronisasi",
        description:
          "Kursor per domain yang menandai posisi sinkronisasi terakhir",
      },
      capabilitiesVersion: {
        label: "Versi kapabilitas",
        description:
          "Versi snapshot kapabilitas instans penerima yang dimiliki pemanggil",
      },
      senderCapabilitiesVersion: {
        label: "Versi kapabilitas pengirim",
        description:
          "Versi snapshot kapabilitas milik instans pemanggil sendiri",
      },
      capabilitiesJson: {
        label: "JSON kapabilitas",
        description: "Snapshot manifes alat untuk didaftarkan di instans ini",
      },
      pushPayloads: {
        label: "Payload dorong",
        description:
          "Data pemanggil yang lebih baru dari kursor dorongnya, diterapkan di sini sebelum respons diserialisasi (dorong-tarik dua arah)",
      },
      syncPayloads: {
        label: "Payload sinkronisasi",
        description:
          "Data yang lebih baru dari kursor yang diberikan, per domain",
      },
      syncCounts: {
        label: "Jumlah sinkronisasi",
        description: "Jumlah data yang dikembalikan per domain",
      },
      remoteCursors: {
        label: "Kursor jarak jauh",
        description:
          "Kursor instans ini saat ini; majukan kursor lokal ke posisi ini",
      },
      remoteCapabilitiesVersion: {
        label: "Versi kapabilitas jarak jauh",
        description: "Versi kapabilitas instans ini saat ini",
      },
      capabilities: {
        label: "Kapabilitas",
        description: "Snapshot manifes alat dari instans ini",
      },
      serverTime: {
        label: "Waktu server",
        description: "Stempel waktu server saat ini",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Permintaan sinkronisasi tidak valid",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Autentikasi diperlukan",
        },
        internal: {
          title: "Kesalahan sinkronisasi",
          description: "Terjadi kesalahan saat sinkronisasi",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk melakukan sinkronisasi",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Target sinkronisasi tidak ditemukan",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke endpoint sinkronisasi",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan yang tidak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Masih ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terdeteksi konflik sinkronisasi",
        },
      },
      success: {
        title: "Tersinkronisasi",
        description: "Sinkronisasi selesai dengan baik",
      },
    },
  },
};
