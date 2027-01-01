import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Periksa nama publik",
  titleShort: "Nama publik",
  description:
    "Lihat apakah nama publik masih tersedia. Jika sudah dipakai, Anda mendapat nama serupa yang masih tersedia.",
  tag: "akun",
  fields: {
    name: {
      label: "Nama publik",
      description: "Nama yang akan dilihat orang lain.",
      placeholder: "mis. dimas_dev",
    },
    taken: "Sudah dipakai",
    suggestions: "Nama yang tersedia",
  },
  notice: {
    taken: "Nama ini sudah dipakai. Pilih yang tersedia atau ketik nama lain.",
    takenNumbered:
      "Nama ini sudah dipakai. Pilih yang tersedia, atau kami tambahkan angka pada nama Anda.",
    takenOnSave: "Nama publik ini sudah dipakai. Pilih nama lain.",
  },
  errors: {
    validation: {
      title: "Validasi gagal",
      description: "Parameter permintaan tidak valid",
    },
    unauthorized: {
      title: "Perlu autentikasi",
      description: "Lakukan autentikasi terlebih dahulu",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak memiliki izin akses",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
    unsavedChanges: {
      title: "Perubahan belum tersimpan",
      description: "Perubahan tidak tersimpan",
    },
  },
  success: {
    title: "Sudah diperiksa",
    description: "Nama sudah diperiksa",
  },
};
