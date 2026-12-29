import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    dashboard: "dasbor",
  },
  view: {
    period: "Periode",
    periodOwn: "Periode bawaan",
    periods: {
      today: "Hari ini",
      "this-month": "Bulan ini",
      "last-month": "Bulan lalu",
      "this-quarter": "Kuartal ini",
      "this-year": "Tahun ini",
      "last-year": "Tahun lalu",
      "last-30-days": "30 hari terakhir",
      "last-12-months": "12 bulan terakhir",
    },
    readAt: "Diperbarui: {{time}}",
    empty: "Belum ada apa-apa",
    failed: "Angka ini tidak dapat dimuat.",
    target: "dari {{target}}",
    size: "Awal",
    states: {
      ok: "Baik",
      warning: "Perlu dilihat",
      critical: "Tangani sekarang",
      unknown: "Tidak diketahui",
    },
    noBlocks: "Dasbor ini kosong",
    noBlocksHint: "Tambahkan angka yang ingin Anda lihat setiap hari.",
  },
  edit: {
    start: "Sesuaikan",
    done: "Selesai",
    add: "Tambah blok",
    addTitle: "Angka apa yang ingin Anda lihat?",
    search: "Cari angka",
    noFigures: "Tidak ada angka yang cocok dengan pencarian Anda.",
    undo: "Urungkan",
    reset: "Atur ulang",
    resetHint: "Kembali ke tampilan sebelum perubahan Anda",
    resetCompany: "Tampilan standar untuk seluruh perusahaan",
    share: "Pakai untuk seluruh perusahaan",
    shared: "Semua orang di perusahaan kini melihat tampilan ini.",
    companyLayout: "Anda melihat tampilan perusahaan Anda.",
    defaultLayout: "Anda melihat tampilan standar.",
    ownLayout: "Anda melihat tampilan Anda sendiri.",
    drag: "Seret untuk memindahkan",
    earlier: "Majukan {{name}}",
    later: "Mundurkan {{name}}",
    remove: "Hapus {{name}}",
    settings: "Pengaturan {{name}}",
    display: "Tampilkan sebagai",
    width: "Lebar",
    heading: "Judul",
    period: "Periode",
    dashboardPeriod: "Periode dasbor",
    topRows: "Baris",
    allRows: "Semua baris",
    limit: "Peringatkan saya jika nilainya",
    noLimit: "Tidak pernah",
    above: "di atas",
    below: "di bawah",
    limitValue: "Batas",
    smooth: "Hitung",
    smoothNone: "Apa adanya",
    indicators: {
      average: "Rata-rata 3 terakhir",
      sum: "Jumlah 3 terakhir",
      trend: "Tren 3 terakhir",
    },
    widths: {
      "3": "Seperempat",
      "4": "Sepertiga",
      "6": "Setengah",
      "8": "Dua pertiga",
      "12": "Lebar penuh",
    },
    displays: {
      tile: "Angka",
      progress: "Bilah kemajuan",
      alert: "Pemberitahuan",
      bar: "Batang",
      line: "Garis",
      area: "Area",
      stacked: "Batang bertumpuk",
      ranking: "Peringkat",
      share: "Porsi",
      funnel: "Corong",
      heatmap: "Peta panas",
      list: "Daftar",
      table: "Tabel",
    },
  },
  save: {
    title: "Simpan tampilan dasbor",
    titleShort: "Simpan tampilan",
    description:
      "Pilih angka yang ditampilkan dasbor, urutan, dan ukurannya. Untuk Anda sendiri atau seluruh perusahaan.",
    fields: {
      dashboard: {
        label: "Dasbor",
        description: "Nama alat dasbor, misalnya sales-dashboard.",
      },
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan pemilik tampilan ini.",
      },
      forCompany: {
        label: "Untuk seluruh perusahaan",
        description: "Dilihat semua orang yang tidak punya tampilan sendiri.",
      },
      blocks: {
        label: "Blok",
        description:
          "Blok secara berurutan: sumber, cara tampil, dan lebar. Kosongkan untuk kembali ke tampilan sebelumnya.",
      },
      origin: {
        label: "Tampilan yang dipakai",
      },
    },
    errors: {
      validation: {
        title: "Blok ini tidak cocok",
        description:
          "Sebuah blok menyebut angka yang tidak ada di sini atau cara tampil yang tidak cocok.",
      },
      unauthorized: {
        title: "Masuk dulu",
        description: "Masuk untuk mengubah dasbor Anda.",
      },
      forbidden: {
        title: "Hanya untuk admin perusahaan",
        description:
          "Hanya pemilik atau admin perusahaan yang dapat mengubah tampilan untuk semua orang.",
      },
      notFound: {
        title: "Dasbor tidak ditemukan",
        description: "Tidak ada dasbor dengan nama ini yang dapat Anda ubah.",
      },
      conflict: {
        title: "Tampilan berubah",
        description: "Tampilan sudah berubah. Muat ulang halaman.",
      },
      network: {
        title: "Tidak ada koneksi",
        description: "Periksa koneksi internet Anda lalu coba lagi.",
      },
      server: {
        title: "Tampilan tidak tersimpan",
        description: "Server tidak dapat menyimpan tampilan Anda. Coba lagi.",
      },
      unknown: {
        title: "Terjadi kesalahan",
        description: "Tampilan Anda tidak tersimpan. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan Anda dulu.",
      },
    },
    success: {
      title: "Tampilan tersimpan",
      description: "Dasbor menampilkan blok Anda.",
    },
  },
};
