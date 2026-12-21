import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  network: {
    signup: "Jaringan saat mendaftar",
    payment: "Jaringan pembayaran",
    attribution: "Data jaringan dari DB-IP",
    residential: "Jaringan rumah",
    mobile: "Jaringan seluler",
    hosting: "Hosting",
    vpn: "VPN",
    proxy: "Proksi",
    tor: "Tor",
    relay: "Relai",
    unknown: "Tidak diketahui",
  },
  update: {
    post: {
      title: "Perbarui basis data negara pengunjung",
      titleShort: "Perbarui Geo IP",
      description:
        "Muat tabel negara bulanan dari DB-IP dan lengkapi data prospek yang negaranya belum diketahui. Pencarian berjalan secara lokal tanpa memanggil API pada setiap kunjungan.",
      tag: "Geo IP",
      container: {
        title: "Basis data Geo IP",
        description:
          "Data negara dan ASN berdasarkan IP dari DB-IP (CC BY 4.0). Daftar ASN hosting: bad-asn-list (MIT)",
      },
      fields: {
        force: {
          label: "Paksa unduh",
          description: "Unduh rilis terbaru meski sudah tersimpan",
        },
      },
      response: {
        status: "Status",
        version: "Rilis",
        asnVersion: "Rilis ASN",
        v4Ranges: "Rentang IPv4",
        v6Ranges: "Rentang IPv6",
        backfilled: "Prospek yang negaranya sudah diketahui",
        unresolved: "Prospek yang negaranya belum diketahui",
      },
      errors: {
        unauthorized: {
          title: "Belum masuk",
          description:
            "Masuk sebagai admin untuk memperbarui basis data geografis.",
        },
        forbidden: {
          title: "Tidak diizinkan",
          description:
            "Hanya admin yang dapat memperbarui basis data geografis.",
        },
        server: {
          title: "Pembaruan gagal",
          description: "Gagal memperbarui basis data geografis. Periksa log.",
        },
        unknown: {
          title: "Kesalahan tak terduga",
          description:
            "Terjadi kesalahan saat memperbarui basis data geografis.",
        },
        validation: {
          title: "Masukan tidak valid",
          description: "Periksa kolom permintaan.",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Gagal menghubungi sumber data geografis.",
        },
      },
      success: {
        title: "Basis data geografis sudah diperiksa",
        description: "Tabel negara sudah memakai data terbaru.",
      },
    },
    task: {
      description:
        "Perbarui tabel negara DB-IP setiap bulan dan lengkapi data negara prospek setiap jam",
    },
  },
  enums: {
    updateStatus: {
      updated: "Diperbarui",
      current: "Sudah terbaru",
      unavailable: "Gagal mengunduh",
    },
  },
};
