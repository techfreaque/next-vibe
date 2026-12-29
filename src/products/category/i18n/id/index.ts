import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produk",
    category: "Kategori",
    create: "Buat",
  },
  patch: {
    title: "Ubah kategori",
    description:
      "Ganti nama, pindahkan ke bawah kategori lain, ubah urutan, atau sembunyikan.",
    isActiveLabel: "Dipakai",
    isActiveHint:
      "Kategori tersembunyi tidak lagi muncul saat memilih. Produk tetap memakai kategorinya.",
    saved: "Kategori tersimpan",
    save: "Simpan",
    productCount: "Produk",
    edit: "Ubah",
    hiddenState: "Tersembunyi",
    showProducts: "Lihat produk",
    loop: "Kategori tidak bisa berada di bawah dirinya sendiri.",
  },
  post: {
    title: "Buat kategori",
    titleShort: "Buat kategori",
    description: "Tambahkan kategori untuk merapikan produk dalam katalog.",
    name: {
      label: "Nama kategori",
      placeholder: "Jasa desain",
    },
    companyId: {
      label: "Perusahaan",
      description: "Hubungkan kategori ini ke perusahaan",
    },
    parentId: {
      label: "Kategori induk",
      description:
        "Pilih kategori induk jika kategori ini perlu dimasukkan sebagai subkategori",
    },
    sortOrder: {
      label: "Urutan tampil",
      description: "Angka yang lebih kecil tampil lebih dulu",
      placeholder: "0",
    },
    errors: {
      validation: {
        title: "Periksa formulir",
        description: "Periksa kolom formulir lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membuat kategori",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk membuat kategori ini",
      },
      conflict: {
        title: "Sudah ada",
        description: "Kategori dengan nama ini sudah ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Ada kendala di pihak kami. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Kategori dibuat",
      description: "Kategori produk siap dipakai.",
    },
    response: {
      id: "ID kategori",
      name: "Nama kategori",
    },
  },
};
