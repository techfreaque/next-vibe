import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Buat skill. Bagikan link. Dapat komisi tiap bulan.",
    description:
      "Skill {{appName}}: setelan AI yang dibuat sekali, dibagikan ke mana saja. Dapat {{directPct}} dari tiap pembayaran pengguna Anda, plus {{skillBonusPct}} saat orang lain membagikannya.",
    category: "Ekonomi Skill",
    imageAlt:
      "Seseorang merancang skill AI dan mendapat penghasilan rutin dengan membagikannya",
    keywords:
      "skill AI, penghasilan pasif, program referral, {{appName}}, AI kustom, berbagi skill, ekonomi skill, AI skills, passive income",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Ekonomi Skill",
    readTime: "7 menit baca",
    title: "Buat skill. Bagikan link. Dapat komisi tiap bulan.",
    subtitle:
      "Racik AI siap pakai sekali saja. Bagikan di mana pun. Dapatkan {{directPct}} berulang dari setiap pembayaran orang yang mendaftar lewat link Anda, selamanya.",
    quote:
      '"Saya membuat skill penalaran klinis untuk mahasiswa kedokteran. Tiga bulan kemudian, hasilnya sudah menutup langganan saya sendiri, bahkan lebih."',
  },
  whatAreSkills: {
    title: "Apa itu skill di {{appName}}?",
    p1: "Skill menggabungkan system prompt, persona pendamping, pilihan model untuk tiap modalitas, suara, dan pengaturan gambar menjadi satu setelan AI yang bisa dipakai ulang. Anggap saja resep: Anda menemukan bahan yang tepat sekali, lalu siapa pun bisa memakainya.",
    p2: "Platform ini punya {{modelCount}} model: arus utama, open source, tanpa sensor. Setiap skill mengatur model mana untuk percakapan, mana untuk vision, mana untuk membuat gambar, dan suara apa yang dipakai. Kebanyakan pengguna tidak perlu menyentuh pengaturan itu. Mereka cukup memakai skill-nya. Anda, sebagai pembuat, cukup mengaturnya sekali.",
    p3: "Membuat skill itu gratis. Tanpa langganan berbayar. Tanpa coding. Kalau Anda bisa menjelaskan apa yang harus dilakukan AI, Anda bisa membuat skill.",
    buildTitle: "Tiga cara membuat skill",
    build1Title: "Manual di halaman skill",
    build1Body:
      "Kendali penuh. Atur setiap pengaturan langsung. Cocok jika Anda tahu persis apa yang diinginkan.",
    build2Title: "Minta Thea atau Hermes lewat percakapan",
    build2Body:
      "Jelaskan apa yang ingin Anda buat. Bertukar ide dengan mereka: biarkan mereka menyusun system prompt, menantang ide Anda, lalu ulangi. Cara terbaik untuk membuat sesuatu yang bernuansa. Mereka paham platformnya.",
    build3Title: "Untuk developer: buat skill.ts",
    build3Body:
      "Minta agent Anda membuat file skill. Hasilnya skill.ts dengan struktur yang sama seperti skill pendamping bawaan: siap di-commit dan langsung dipakai.",
  },
  shareLink: {
    title: "Mekanisme link berbagi: cara Anda benar-benar mendapat komisi",
    p1: "Saat Anda menekan Share & Earn di skill mana pun, Anda mendapat URL yang melakukan dua hal sekaligus:",
    bullet1:
      "Menampilkan skill ke pengunjung: apa fungsinya, bagaimana pengaturannya, AI jenis apa",
    bullet2:
      "Menempatkan Anda di rantai referral: siapa pun yang mendaftar lewat link ini dicatat atas nama Anda",
    p2: "Artinya dalam praktik: saat seseorang mendaftar lewat link skill Anda, Anda adalah perujuk langsungnya. Anda mendapat {{directPct}} dari setiap pembayaran mereka, selamanya. Dan saat anggota lain membagikan skill Anda dengan link mereka sendiri, Anda tetap mendapat {{skillBonusPct}} sebagai pembuat skill: dari pengguna yang tidak pernah Anda sentuh.",
    p3: "Ini bukan hadiah sekali. Bukan bonus pendaftaran. Setiap perpanjangan langganan, setiap isi ulang, setiap pembelian. Anda mendapat {{directPct}} darinya. Kerjanya cukup sekali.",
    p4: "URL-nya seperti ini: {{appName}}/track?ref=YOUR_CODE&url=/en/skill/SKILL_ID",
  },
  examples: {
    title: "Skill yang benar-benar dibagikan dan menghasilkan",
    p1: "Skill paling sukses menyelesaikan masalah spesifik yang berulang dan sulit dijelaskan tanpa ditunjukkan. Berikut pola yang terbukti:",
    example1Title: "Pendamping spesialis",
    example1Body:
      "Seorang mahasiswa kedokteran membuat skill yang berbicara seperti rekan klinis senior: kasus, diagnosis banding, bernalar di bawah tekanan. Dibagikan di forum kedokteran. Setiap pendaftar dari komunitas itu membayar tiap bulan.",
    example2Title: "Produk sebenarnya dari penjual ilmu",
    example2Body:
      "Coach, konsultan, pembuat kursus. Selama ini mereka menjual PDF dan sesi Zoom. Skill yang dirancang baik dengan keahlian asli mereka menghasilkan pendapatan rutin tanpa beban operasional. Ini lebih baik daripada kursus.",
    example3Title: "Pilihan tanpa sensor",
    example3Body:
      "Skill dengan model tanpa sensor untuk menulis kreatif, roleplay, atau debat. Dibagikan di komunitas yang tiap hari frustrasi dengan sensor AI arus utama. Niat mendaftarnya tinggi.",
    example4Title: "Code reviewer untuk developer",
    example4Body:
      "Paham stack Anda, menegakkan konvensi tim Anda. Dibagikan di komunitas engineering yang penuh orang dengan pengeluaran AI $100–200/bulan. Pendaftar bernilai tinggi yang bertahan.",
  },
  theMath: {
    title: "Hitungannya: {{directPct}} per pengguna per bulan, selamanya",
    p1: "Saat seseorang mendaftar lewat link skill Anda dan berlangganan, Anda mendapat {{directPct}} dari setiap pembayarannya. Orang lain membagikan skill Anda? Anda juga mendapat {{skillBonusPct}} dari pendaftar mereka. Bukan hanya bulan pertama. Setiap bulan, selama mereka berlangganan.",
    tableHeaderProfile: "Profil pengguna",
    tableHeaderSpend: "Pengeluaran bulanan",
    tableHeaderEarn: "Komisi Anda/bln (via link skill)",
    row1Profile: "Pelanggan Starter",
    row1Spend: "{{planPrice}}/bln",
    row1Earn: "{{planEarn}}/bln",
    row2Profile: "Starter + 1 paket kredit",
    row2Spend: "{{plusPackSpend}}/bln",
    row2Earn: "{{plusPackEarn}}/bln",
    row3Profile: "Pengguna aktif: Starter + {{heavyPacks}} paket",
    row3Spend: "{{heavySpend}}/bln",
    row3Earn: "{{heavyEarn}}/bln",
    row4Profile: "Pengguna berat: Starter + {{powerPacks}} paket",
    row4Spend: "{{powerSpend}}/bln",
    row4Earn: "{{powerEarn}}/bln",
    p2: "Skill adalah umpannya. Link adalah pendapatannya. Anda tetap mendapat komisi entah orang itu memakai skill Anda setiap hari atau beralih ke yang lain: atribusi referral tetap milik Anda.",
    p3: "Bagikan skill di lima tempat. Sebagian orang mengklik. Sebagian mendaftar. Pendaftar itu memberi Anda {{directPct}} setiap bulan. Bagikan skill lain bulan depan. Penghasilan Anda bertambah tanpa kerja yang bertambah sebanding.",
  },
  chain: {
    title: "Anda juga dapat komisi saat pengguna Anda merujuk orang lain",
    p1: "Saat pengguna yang Anda rujuk merujuk orang lain, Anda ikut mendapat bagian dari pembayaran itu: hingga 5 level, tiap level separuhnya:",
    level1:
      "Level 2 (rujukan dari rujukan Anda): ~{{skillBonusPct}} dari setiap pembayaran",
    level2: "Level 3: ~{{level3Pct}} dari setiap pembayaran",
    level3: "Level 4: ~{{level4Pct}} dari setiap pembayaran",
    level4: "Level 5: ~{{level5Pct}} dari setiap pembayaran",
    p2: "Jujur saja: bonus rantai cepat mengecil. Hampir seluruh penghasilan Anda datang dari {{directPct}} rujukan skill langsung. Anggap komisi rantai sebagai bonus: jangan kejar kedalaman, kejar kualitas share.",
  },
  howTo: {
    title: "5 menit menuju link berbagi pertama Anda",
    step1Title: "Buat atau temukan skill",
    step1Body:
      "Buat dari nol di halaman skill, minta Thea atau Hermes membantu menyusunnya, atau temukan skill bawaan yang layak dibagikan.",
    step2Title: "Buka skill-nya",
    step2Body:
      "Klik skill untuk melihat halaman detailnya. Di sana ada tombol Share & Earn.",
    step3Title: "Buat link berbagi Anda",
    step3Body:
      "Klik Share & Earn. Jika sudah punya kode referral, pilih kodenya. Jika belum, buat dalam tiga detik. Link Anda membawa kode referral dan ID skill: atribusi tercatat otomatis.",
    step4Title: "Bagikan di tempat yang tepat",
    step4Body:
      "Posting di komunitas yang benar-benar akan memakai skill itu: server Discord, subreddit, thread forum, postingan blog, channel Slack. Spesifik mengalahkan luas.",
    step5Title: "Pantau dasbor",
    step5Body:
      "Dasbor referral Anda menampilkan pengunjung, pendaftar, dan komisi secara real time. Setiap pendaftar baru lewat link Anda berarti {{directPct}} pendapatan berulang.",
  },
  close: {
    title: "Skill adalah produknya. Link adalah pendapatannya.",
    p1: 'Kebanyakan orang mengira program referral berarti membagikan link pendaftaran biasa. Itu bisa, tapi sulit dijual. "Ini link ke platform AI" tidak akan ke mana-mana. "Ini AI yang berpikir seperti klinisi senior" adalah sesuatu yang benar-benar orang kirimkan.',
    p2: "Buat yang ingin Anda pakai sendiri. Buat spesifik. Lalu bagikan link-nya. {{directPct}} akan datang dengan sendirinya.",
    createSkill: "Buat skill pertama Anda",
    referralPage: "Siapkan kode referral Anda",
  },
};
