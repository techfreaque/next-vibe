import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  credits: "{{count}} kredit",
  unknown: "tidak diketahui",
  more: "{{count}} lagi",
  open: "Buka {{provider}}",
  nothingEarned: "tanpa pemasukan",
  allModels: "Semua model",
  allProviders: "Semua penyedia",
  steps: {
    topUp: {
      title: "Isi {{amount}} di {{provider}}",
      effect:
        "Bersama sisanya, cukup sekitar {{covers}} dengan pemakaian saat ini. Hanya Max yang bisa membayar. Uang yang masuk tetap di sana.",
    },
    assign: {
      title: "Pindahkan {{unassigned}} ke kunci API di {{provider}}",
      effect:
        "Kreditnya sudah dibeli, tetapi panggilan hanya memakai yang ada di kunci. Tanpa biaya.",
    },
    reread: {
      title: "Baca saldo lagi",
      effect:
        "Lakukan setelah pembayaran. Kasus ini tertutup sendiri dalam satu jam begitu uangnya cukup untuk {{enough}}.",
      link: "Baca saldo",
    },
    usage: {
      title: "Lihat siapa yang memakai {{provider}}",
      effect:
        "Menampilkan orang, model, dan biaya 7 hari terakhir. Tidak mengubah apa pun.",
      link: "Buka laporan pemakaian",
    },
    compare: {
      title: "Bandingkan panggilan di {{provider}} dengan catatan kita",
      effect:
        "Cari jam dan model yang tidak kita kenal. Kalau ada, buat kunci baru di sana, masukkan ke {{setting}} di kedua server, lalu hapus yang lama. Kunci curian langsung berhenti.",
    },
    key: {
      title: "Periksa akses di {{provider}}",
      effect:
        "Masuk dan lihat apakah kuncinya masih berlaku. Letaknya di {{setting}}.",
    },
    write: {
      title: "Hubungi {{provider}}",
      effect:
        "Beri tahu bahwa kredit mereka di {{hosts}} habis. Hanya mereka yang bisa mengisinya.",
    },
    absorbed: {
      title: "Lihat apa yang kita bayar tanpa menagih siapa pun",
      effect:
        "Mendaftar jawaban gagal dan terhenti per penyedia dan hari. Tidak mengubah apa pun.",
      link: "Buka biaya yang ditanggung",
    },
    margins: {
      title: "Hitung ulang margin setiap model",
      effect:
        "Menampilkan biaya dan pemasukan per penyedia dan model untuk hari penuh terakhir. Tidak mengubah apa pun.",
      link: "Buka pemeriksaan margin",
    },
    prices: {
      title: "Bandingkan harga kita dengan harga penyedia",
      effect:
        "Menampilkan harga daftar yang sudah usang. Dengan --write, harga baru masuk ke kode dan berlaku di rilis berikutnya.",
    },
    reconcile: {
      title: "Bandingkan lagi 3 hari terakhir",
      effect:
        "Menampilkan jumlah tagihan dan catatan per model. Catatan yang terlambat hilang dari daftar. Tidak menyimpan apa pun.",
      link: "Buka perbandingan",
    },
    refunds: {
      title: "Lihat pengembalian dana 7 hari terakhir",
      effect:
        "Menampilkan siapa yang menerima uang kembali dan untuk pembayaran mana. Tidak mengubah apa pun.",
      link: "Buka pengembalian dana",
    },
    disputes: {
      title: "Jawab sengketa",
      effect:
        "Menampilkan setiap sengketa terbuka dan batas hari jawaban kita untuk bank.",
      link: "Buka sengketa",
    },
    cancellations: {
      title: "Lihat paket yang berakhir",
      effect:
        "Menampilkan siapa yang pergi, paketnya, dan cara bayarnya. Tidak mengubah apa pun.",
      link: "Buka paket yang berakhir",
    },
    supplier: {
      title: "Cari pembayaran untuk tanda terima ini",
      effect:
        "Menampilkan tanda terima yang menunggu bank. Impor rekening koran terbaru atau cocokkan pembayarannya secara manual.",
      link: "Buka tanda terima",
    },
    checkout: {
      title: "Hitung ulang pembelian",
      effect:
        "Menampilkan berapa pembeli yang mencoba dan berapa yang membayar. Tidak mengirim apa pun.",
      link: "Hitung ulang",
    },
    attempts: {
      title: "Lihat percobaan kartu terbaru",
      effect:
        "Menampilkan setiap percobaan dan jawaban bank. Tidak mengubah apa pun.",
      link: "Buka percobaan",
    },
    topUpOpen: {
      title: "Isi saldo di {{provider}}",
      effect: "Hanya Max yang bisa membayar. Uang yang masuk tetap di sana.",
    },
    freeLimit: {
      title: "Lihat batas kredit gratis hari ini",
      effect:
        "Menunjukkan berapa yang terpakai dan oleh siapa. Tidak mengubah apa pun.",
      link: "Buka batasnya",
    },
  },
  cause: {
    unassigned:
      "Kredit senilai {{unassigned}} yang sudah dibeli tidak ada di kunci API, jadi panggilan tidak bisa memakainya.",
    autoTopUpFailed:
      "Di bawah {{trigger}} seharusnya terisi otomatis, tetapi gagal.",
    autoTopUpDue:
      "Saldo di bawah {{trigger}} dan isi ulang otomatis belum masuk.",
    moreUse:
      "Pemakaian lebih tinggi dari biasanya: {{spend}} dalam 24 jam terakhir, biasanya {{normal}}.",
    normalUse: "Pemakaian normal. Isi ulang terakhir hampir habis.",
    unreadable: "Jawaban penyedia: {{reason}}",
    hosts:
      "{{provider}} meneruskan panggilan kita ke host lain dan kreditnya sendiri di {{hosts}} habis. Saldo kita aman.",
    unexplained:
      "Panggilan yang tidak kita catat, atau orang lain memakai kunci kita.",
    absorbed:
      "{{absorbed}} terpakai untuk jawaban yang tidak ditagihkan ke siapa pun. Harga bukan penyebabnya.",
    onePerson: "Satu akun memakai {{share}} dari jumlah itu.",
    manyPeople:
      "Beberapa orang memakai lebih banyak bersamaan: {{accounts}} akun.",
    nothingBooked: "Hari itu kita tidak mencatat apa pun untuk model ini.",
    bookedLess: "Tagihan penyedia lebih besar dari catatan kita.",
    bookedMore: "Catatan kita lebih besar dari tagihan penyedia.",
    declined: "Bank menolak {{declines}} percobaan.",
    notReached:
      "Tidak ada percobaan yang sampai ke bank. Mungkin halaman pembayaran rusak atau pesan dari penyedia pembayaran tidak masuk.",
    usedUp: "Pemakaian normal. Isi ulang terakhir sudah habis.",
    free: "{{freeShare}} di antaranya memakai kredit gratis, dan itu kita yang bayar.",
  },
  ifNothing: {
    bookedMore:
      "Tidak ada yang rugi. Margin yang kita tampilkan lebih rendah sebesar ini dari yang sebenarnya.",
    stop: "{{stopCount}} model berhenti menjawab karena tidak ada di penyedia lain: {{stopNames}}.",
    noStop: "Tidak ada model yang berhenti, semuanya ada di penyedia lain.",
    move: "{{moveCount}} model pindah ke penyedia lain, yang bisa lebih mahal.",
    unreadable:
      "Kita tidak akan tahu saat uang di sana habis, dan panggilan gagal tanpa peringatan.",
    hosts: "Model tetap menjawab, tetapi setiap jawaban lebih mahal bagi kita.",
    covered:
      "Tidak ada yang rusak, pemasukan menutupnya. Saldo {{left}} hanya habis lebih cepat.",
    loss: "Kita rugi di setiap jawaban seperti ini.",
    unexplained:
      "Kalau kuncinya dicuri, ini berlanjut sampai uang di sana habis.",
    search:
      "Pencarian web tetap jalan dengan mesin pencari lain. Hanya orang yang memilih {{provider}} sendiri yang mendapat error.",
    searchStops:
      "Pencarian web berhenti, karena tidak ada mesin pencari lain yang diatur.",
  },
  proof: {
    calls: "{{calls}} panggilan dari {{accounts}} akun",
    split:
      "Terjelaskan oleh catatan kita: {{explained}}. Masih dicatat: {{timing}}. Tidak terjelaskan: {{unexplained}}",
    estimate:
      "Biaya dihitung dari catatan kita karena penyedia tidak menampilkannya",
    read: "Saldo dibaca {{time}}: {{left}}",
    prices: "Harga per 1 juta token, masuk/keluar: {{prices}}",
    lastPaid: "Pembayaran terakhir: {{time}}",
  },
  over: {
    money: {
      subject: "{{provider}}: {{left}} cukup untuk {{lasts}}",
      summary:
        "Itu cukup dengan pemakaian saat ini. Tidak ada lagi yang perlu dilakukan.",
    },
    subject: "{{provider}}: kembali normal",
    named: "Selesai: {{subject}}",
    summary:
      "Pemeriksaan tidak lagi menemukannya. Tidak ada lagi yang perlu dilakukan.",
  },
  figures: {
    left: "Sisa",
    lasts: "Cukup untuk",
    daySpend: "Terpakai dalam 24 jam",
    stop: "Model yang akan berhenti",
    paid: "Dibayar pengguna kita",
    loss: "Kerugian",
    unexplained: "Tidak terjelaskan",
    limit: "Batas peringatan",
    topAccount: "Akun terbesar",
    window: "Periode",
    missing: "Kurang dari target",
    margin: "Margin {{name}}",
    billed: "Ditagih penyedia",
    booked: "Kita catat",
    refunded: "Dikembalikan ke pelanggan",
    sales: "Penjualan hari itu",
    protective: "Pengembalian untuk cegah penipuan",
    disputes: "Sengketa",
    atRisk: "Uang yang terancam",
    ended: "Paket berakhir",
    receipts: "Tanda terima tanpa pembayaran",
    buyers: "Pembeli yang mencoba",
    paying: "Pembeli yang membayar",
    cost: "Dibayar ke penyedia",
    earned: "Pemasukan",
  },
  tables: {
    below: "Di bawah target",
    gaps: "Ditagih di atas harga daftar kita",
    perModel: "Per model",
    margin: "Margin",
    cost: "Biaya",
    earned: "Pemasukan",
    why: "Alasan",
    host: "Host",
    listed: "Menurut harga daftar",
    billed: "Ditagih",
    answers: "Jawaban",
    difference: "Selisih",
  },
  cases: {
    low: {
      subject: "{{provider}} habis dalam {{lasts}}: sisa {{left}}",
      summary:
        "Sisa di {{provider}} {{left}}, terpakai {{rate}}. Cukup untuk {{lasts}}.",
    },
    spent: {
      subject: "{{provider}} kosong",
      summary:
        "Saldo di {{provider}} {{left}}. Panggilan ke sana gagal sampai kita isi ulang.",
    },
    empty: {
      subject: "{{provider}} menolak panggilan kita: uangnya habis",
      summary:
        "{{provider}} menolak panggilan sejak {{since}} karena uang kita di sana habis. Sisa: {{left}}.",
    },
    unreadable: {
      subject: "{{provider}}: saldo tidak terbaca selama {{stale}}",
      summary: "Sudah {{stale}} kita tidak bisa membaca saldo di {{provider}}.",
    },
    hosts: {
      subject: "Kredit {{provider}} di satu host habis: jawaban lebih mahal",
      summary:
        "{{provider}} kehabisan kredit di {{hosts}} dan memakai host yang lebih mahal untuk panggilan kita.",
    },
    covered: {
      subject: "{{provider}}: pengeluaran {{ratio}} kali biasanya, tertutup",
      summary:
        "{{provider}} menghabiskan {{spend}} dalam {{hours}}, biasanya {{normal}}. Pengguna kita membayar {{billed}}, jadi kita tidak rugi.",
    },
    coveredNew: {
      subject: "{{provider}}: {{spend}} dalam {{hours}}, tertutup",
      summary:
        "{{provider}} menghabiskan {{spend}} dalam {{hours}}. Seminggu sebelumnya tidak ada yang memakainya. Pengguna kita membayar {{billed}}, jadi kita tidak rugi.",
    },
    loss: {
      subject: "{{provider}}: rugi {{loss}} dalam {{hours}}",
      summary:
        "{{provider}} menghabiskan {{spend}} dalam {{hours}}, tetapi pengguna kita hanya membayar {{billed}}.",
    },
    unexplained: {
      subject: "{{provider}}: {{unexplained}} terpakai tanpa penjelasan",
      summary:
        "{{provider}} memotong {{spend}} dari saldo kita dalam {{hours}}. Catatan kita tidak menjelaskan {{unexplained}}.",
    },
    margin: {
      subject: "Margin {{name}} {{margin}}, targetnya {{target}}",
      summary:
        "Pada {{day}}, {{count}} penyedia atau model menghasilkan kurang dari {{target}}. Kurang {{missing}} dari target.",
      cause: "Harganya tidak menutup biaya.",
      ifNothing: "Kerugian yang sama terulang setiap hari model ini dipakai.",
    },
    listPrice: {
      subject:
        "{{name}} lebih mahal dari harga daftar kita, {{missing}} sehari",
      summary:
        "Pada {{day}}, {{count}} host menagih lebih dari harga yang kita tampilkan. Pengguna membayar harga yang tampil, jadi kita menanggung {{missing}}.",
      cause:
        "Penyedia mengubah harganya dan daftar kita masih memakai yang lama.",
      ifNothing: "Kita membayar selisihnya di setiap jawaban.",
    },
    dayMargin: {
      subject: "{{day}}: margin {{margin}}",
      summary:
        "Pada {{day}} penyedia memakan bagian pemasukan lebih besar dari rencana. Sisa: {{amount}}.",
      cause:
        "Pemakaian gratis, jawaban yang tidak ditagihkan, atau harga terlalu rendah.",
      ifNothing: "Besok bisa terjadi lagi.",
    },
    billingGap: {
      subject: "Tagihan {{provider}} dan catatan kita berbeda {{amount}}",
      summary:
        "Pada {{day}}, tagihan {{provider}} dan catatan kita berbeda untuk {{count}} model. Selisih terbesar: {{name}}.",
      cause: "Sebagian panggilan ditagih tetapi tidak dicatat.",
      ifNothing:
        "Margin yang kita tampilkan meleset sebesar ini dan panggilan itu tidak dibayar.",
    },
    refunds: {
      subject: "{{rate}} pembayaran {{day}} dikembalikan",
      summary:
        "{{refunded}} dari {{paid}} pembayaran {{day}} dikembalikan, total {{amount}}. Pengembalian untuk cegah penipuan tidak dihitung.",
      cause: "Belum diketahui. Alasannya ada di pengembalian dana.",
      ifNothing:
        "Tidak ada yang rusak. Kalau penyebabnya sama, lebih banyak orang akan meminta uangnya.",
    },
    disputes: {
      subject: "{{count}} sengketa kartu pada {{day}}: {{amount}}",
      summary:
        "Pada {{day}}, {{count}} pemegang kartu menyengketakan pembayaran, total {{amount}}.",
      cause: "Kartu curian, atau pelanggan yang tidak mengenali tagihannya.",
      ifNothing:
        "Tanpa jawaban, bank biasanya memihak pemegang kartu. Terlalu banyak sengketa bisa membuat kita kehilangan pembayaran kartu.",
    },
    cancellations: {
      subject:
        "{{count}} paket berbayar berakhir pada {{day}}, biasanya {{normal}}",
      summary:
        "Pada {{day}}, paket berbayar {{count}} pelanggan berakhir. Biasanya {{normal}} per hari.",
      cause:
        "Paket yang dibatalkan dan mencapai hari terakhir, serta perpanjangan yang gagal.",
      ifNothing: "Pelanggan pergi dan kita tidak tahu alasannya.",
    },
    supplier: {
      subject: "{{supplier}}: {{count}} tanda terima tanpa pembayaran",
      summary:
        "{{count}} tanda terima {{supplier}} tidak punya pembayaran di bank, yang tertua dari {{since}}.",
      cause:
        "Rekening koran belum diimpor, atau pembayarannya dari rekening lain.",
      ifNothing:
        "Pembukuan untuk tanda terima ini tetap terbuka dan biayanya tidak ada di pencocokan bank.",
    },
    checkout: {
      subject: "Tidak ada yang membayar dengan {{provider}} selama {{lasts}}",
      summary:
        "{{buyers}} pembeli mencoba membayar dengan {{provider}} dan tidak ada yang selesai. Biasanya {{normal}} membayar.",
      cause: "Pembelian tidak sampai selesai.",
      ifNothing: "Kita kehilangan setiap penjualan selama pembayaran rusak.",
    },
    lowUnknown: {
      subject: "{{provider}} hampir habis: sisa {{left}}",
      summary:
        "Sisa di {{provider}} {{left}}. Batas peringatannya {{threshold}}.",
    },
  },
  marginCauses: {
    shownPrice: "Biaya di atas harga yang ditampilkan",
    paidPrice: "Harga pemakaian berbayar belum memenuhi target margin",
    ledgerMargin: "Margin pemakaian tercatat di bawah target",
    absorbed: "Permintaan gagal atau tidak ditagih",
    unsettled: "Tagihan penyedia belum tercatat",
    unexplained: "Debit saldo yang belum terjelaskan",
  },
  perHour: "{{amount}} per jam",
  perDay: "{{amount}} per hari",
};
