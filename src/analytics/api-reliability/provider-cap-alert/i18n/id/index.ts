import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    empty: {
      subject: "{{provider}} menolak permintaan kita: saldo habis",
      summary:
        "{{provider}} menolak permintaan kita karena saldo kita di sana habis. Saldo ini tidak bisa kita baca sendiri.",
    },
    outage: {
      subject: "{{model}} tidak menjawab lewat {{provider}}",
      summary:
        "{{count}} permintaan gagal dalam {{hours}}, tidak satu pun berhasil. {{others}}",
    },
    near: {
      subject: "{{provider}}: {{percent}} batas harian terpakai",
      summary:
        "Hari ini terpakai {{spent}} dari {{cap}}. Saat batas tercapai, {{provider}} menolak semua permintaan sampai tengah malam UTC.",
    },
    cap: {
      subject: "{{provider}} mencapai batas harian",
      summary:
        "{{provider}} menolak permintaan kita sampai tengah malam UTC karena kunci kita mencapai batas harian. Terpakai hari ini: {{spent}}.",
    },
  },
  others: {
    some: "Penyedia lain juga punya: {{names}}.",
    none: "Tidak ada penyedia lain yang punya, jadi tidak ada yang bisa memakainya.",
  },
  cause: {
    empty:
      "{{provider}} sendiri menyatakan saldo kita tidak cukup untuk permintaan itu.",
    concurrency:
      "{{provider}} tidak menerima lebih banyak permintaan sekaligus (429).",
    context:
      "Permintaannya lebih panjang dari yang diterima {{provider}} (400).",
    worker: "{{provider}} tidak punya mesin kosong untuk ini (546).",
    stream: "{{provider}} memutus jawabannya.",
    http: "{{provider}} menjawab dengan error {{status}}.",
    cap: "Batas ini diatur di akun kita di {{provider}}, bukan di aplikasi kita.",
  },
  ifNothing: {
    empty: "Model yang hanya ada di {{provider}} tetap gagal.",
    some: "Setiap permintaan lebih dulu kehilangan waktu di {{provider}}.",
    none: "Siapa pun yang memilih {{model}} mendapat error.",
    cap: "Model yang hanya ada di {{provider}} gagal sampai tengah malam UTC.",
  },
  steps: {
    topUp: {
      title: "Isi saldo {{provider}}",
      effect: "Model menjawab lagi beberapa menit setelah pembayaran.",
    },
    errors: {
      title: "Baca pesan errornya",
      effect: "Menampilkan error model ini. Tidak mengubah apa pun.",
      link: "Buka error",
    },
    provider: {
      title: "Periksa akun kita di {{provider}}",
      effect: "Cari gangguan, batas, atau nama model baru.",
      link: "Buka {{provider}}",
    },
    off: {
      title: "Lepas model ini dari {{provider}}",
      effect: "Matikan jalur ini di daftar model lalu rilis.",
      undo: "Nyalakan lagi jalurnya.",
    },
    raise: {
      title: "Naikkan atau hapus batas harian",
      effect:
        "Atur di akun kita di {{provider}}. Model langsung menjawab lagi.",
    },
  },
  figures: {
    failed: "Permintaan gagal",
    spent: "Terpakai hari ini",
    cap: "Batas harian",
    route: "Jalur",
  },
  over: {
    empty:
      "{{provider}} tidak menolak permintaan karena saldo kurang selama {{hours}}.",
    unused:
      "Selama {{hours}} tidak ada yang lewat {{provider}} ke {{model}}, jadi belum diketahui apakah sudah menjawab lagi.",
    subject: "Selesai: {{subject}}",
    outage: "{{model}} menjawab lagi lewat {{provider}}.",
    cap: "Sejak tengah malam UTC batasnya dihitung dari nol lagi.",
  },
};
