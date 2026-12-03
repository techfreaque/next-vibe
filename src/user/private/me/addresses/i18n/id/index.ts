import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alamat pengguna",
  tag: "Alamat",

  list: {
    title: "Alamat penagihan",
    titleShort: "Alamat saya",
    description: "Lihat daftar alamat tersimpan",
    response: {
      addresses: "Alamat",
    },
    widget: {
      back: "Kembali",
      addAddress: "Tambahkan alamat",
      edit: "Edit",
      delete: "Hapus",
      billing: "Penagihan",
      delivery: "Pengiriman",
      empty: "Belum ada alamat tersimpan",
      emptyHint:
        "Simpan alamat agar tidak perlu mengetiknya lagi saat membayar.",
      emptyCta: "Tambahkan alamat pertama",
      loading: "Memuat alamat…",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada alamat yang ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
        detail: "Alamat Anda gagal dimuat: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
    success: { title: "Berhasil", description: "Alamat berhasil diambil" },
  },

  create: {
    title: "Tambahkan alamat",
    titleShort: "Tambahkan alamat",
    description: "Simpan alamat baru ke akun Anda",
    fields: {
      label: {
        label: "Label",
        description: "Beri nama untuk alamat ini, misalnya Rumah atau Kantor",
        placeholder: "Rumah",
      },
      fullName: {
        label: "Nama lengkap",
        description: "Nama kontak untuk alamat ini",
        placeholder: "Jane Doe",
      },
      company: {
        label: "Perusahaan",
        description: "Nama perusahaan (opsional)",
        placeholder: "Acme Corp",
      },
      phone: {
        label: "Telepon",
        description: "Nomor telepon kontak",
        placeholder: "+1 555 000 0000",
      },
      vatNumber: {
        label: "Nomor PPN",
        description: "Nomor registrasi PPN Uni Eropa",
        placeholder: "DE123456789",
      },
      taxId: {
        label: "Nomor pajak",
        description: "Nomor identifikasi pajak nasional",
        placeholder: "123-45-6789",
      },
      addressLine1: {
        label: "Baris alamat 1",
        description: "Nama jalan dan nomor",
        placeholder: "123 Main St",
      },
      addressLine2: {
        label: "Baris alamat 2",
        description: "Apartemen, suite, atau unit (opsional)",
        placeholder: "Suite 4B",
      },
      city: { label: "Kota", description: "Kota", placeholder: "Berlin" },
      region: {
        label: "Negara bagian / wilayah",
        description: "Negara bagian atau wilayah (opsional)",
        placeholder: "Bayern",
      },
      postalCode: {
        label: "Kode pos",
        description: "ZIP atau kode pos",
        placeholder: "10115",
      },
      country: {
        label: "Negara",
        description: "Kode negara ISO 3166-1 alpha-2",
        placeholder: "DE",
      },
      isDefaultBilling: {
        label: "Alamat penagihan utama",
        description: "Gunakan sebagai alamat penagihan utama",
      },
      isDefaultDelivery: {
        label: "Alamat pengiriman utama",
        description: "Gunakan sebagai alamat pengiriman utama",
      },
    },
    response: {
      id: "ID alamat",
      label: "Label",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa kolom wajib",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengguna tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
        detail: "Alamat gagal disimpan: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
    },
    success: {
      title: "Alamat tersimpan",
      description: "Alamat ditambahkan ke akun Anda",
    },
    widget: {
      saved: "Alamat sudah disimpan.",
      backToAddresses: "Kembali ke daftar alamat",
    },
  },
};
