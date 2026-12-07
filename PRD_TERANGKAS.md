# PRD TERANGKAS: Platform Ringkasan Arus Kas untuk Usaha Mikro

| | |
|---|---|
| Versi | 0.1 (draf untuk pilot) |
| Penulis | Muhammad Yusuf Arrayyan, Teknik Informatika, Universitas Bengkulu |
| Status | Rancangan. Belum ada kode, belum ada pengguna, belum diuji lapangan |
| Dokumen induk | Esai ACCELORA Competition 2026, tema "Membangun UMKM Cerdas Finansial di Era Digital" |
| Referensi rupa | `DESIGN.md` Wise dari pustaka awesome-design, diadaptasi (lihat bagian 7) |

Catatan kejujuran: semua angka target, anggaran, dan skenario di dokumen ini adalah asumsi rancangan. Angka itu baru boleh dipakai sebagai klaim setelah pilot menghasilkan data.

---

## 1. Ringkasan produk

**Masalah.** Usaha mikro menerima uang lewat QRIS dan tunai, tetapi biaya usaha dan pengeluaran pribadi bercampur di satu dompet atau satu rekening. Mutasi QRIS bukan arus kas, sehingga penyalur kredit sulit membacanya dan pelaku sulit menakar cicilan.

**Solusi.** TERANGKAS adalah aplikasi web progresif (*progressive web app*, PWA) yang memegang tiga arus, tidak lebih:

1. **Penerimaan**: uang masuk dari penjualan (QRIS dan tunai).
2. **Biaya usaha**: uang keluar untuk menjalankan usaha.
3. **Tarikan pemilik**: uang yang diambil pemilik untuk keperluan pribadi.

Dari tiga arus itu aplikasi membuat dua keluaran:

- **Ringkasan Arus Kas**: satu halaman yang dapat dibagikan pelaku ke penyalur kredit atas persetujuannya sendiri.
- **Uji Cicilan**: simulasi apakah cicilan tertentu masih terbayar bila penjualan normal, turun 15 persen, dan turun 30 persen.

**Batas produk (tidak dibuat):**

- Tidak menghitung skor kredit.
- Tidak menyimpan, memindahkan, atau meminjamkan uang.
- Tidak menjanjikan kredit disetujui atau cicilan pasti lunas.
- Tidak menjual data pelaku ke pihak mana pun.

**Pengguna utama.** Pemilik usaha mikro di Kota Bengkulu (pilot 30 usaha). Pengguna kedua: pendamping (mahasiswa, dinas) dan penyalur yang menerima ringkasan.

## 2. Tujuan dan ukuran keberhasilan

| Tujuan | Ukuran | Target pilot (asumsi) |
|---|---|---|
| Pelaku benar-benar mencatat | Usaha aktif mencatat tiap minggu selama 12 bulan | 21 dari 30 |
| Tarikan pemilik tercatat | Usaha yang rutin mencatat tarikan pemilik | 15 dari 30 |
| Ringkasan terbentuk | Usaha yang menghasilkan Ringkasan Arus Kas | 15 dari 30 |
| Waktu kerja pelaku | Waktu mencatat satu hari | di bawah 3 menit |
| Keputusan akhir | Lanjut, ubah, atau henti pada bulan 24 | satu keputusan tertulis |

Ukuran yang sengaja tidak dijanjikan: jumlah kredit cair, penurunan kredit macet, dan kenaikan laba. Ketiganya tidak dapat dibuktikan dari satu pilot kecil.

## 3. Pengguna dan skenario

### 3.1 Persona

| Persona | Gambaran | Kebutuhan utama | Hambatan |
|---|---|---|---|
| **Pelaku usaha mikro** | Pemilik warung, penjahit, penjual makanan; ponsel Android kelas menengah; sinyal tidak selalu stabil | Tahu untung sebenarnya dan kuat tidaknya menanggung cicilan | Waktu sempit, catatan manual, tidak terbiasa istilah keuangan |
| **Pendamping** | Mahasiswa atau petugas dinas yang membina 5 sampai 10 usaha | Melihat siapa yang berhenti mencatat dan membantunya | Tidak boleh melihat data tanpa izin pelaku |
| **Penyalur kredit** | Petugas bank, koperasi, atau lembaga pembiayaan | Ringkasan yang ringkas dan dapat diperiksa | Tidak percaya catatan yang tidak jelas asalnya |

### 3.2 Kisah pengguna utama

1. Sebagai pelaku, saya mencatat penjualan tunai hari ini dalam kurang dari 10 detik.
2. Sebagai pelaku, saya mengunggah mutasi QRIS bulanan agar penerimaan non-tunai terbaca otomatis.
3. Sebagai pelaku, saya menandai setiap uang keluar sebagai biaya usaha atau tarikan pemilik.
4. Sebagai pelaku, saya melihat satu halaman ringkasan yang saya pahami.
5. Sebagai pelaku, saya menguji cicilan Rp X per bulan sebelum menandatangani.
6. Sebagai pelaku, saya memilih sendiri siapa yang boleh melihat ringkasan, dan mencabut izinnya kapan saja.
7. Sebagai pelaku, saya memperbaiki angka yang salah dan melihat jejak perubahannya.
8. Sebagai penyalur, saya membuka ringkasan lewat tautan yang diberikan pelaku dan melihat tanggal, cakupan, serta asal setiap angka.

## 4. Ruang lingkup

### 4.1 MVP (bulan 3 sampai 6, dipakai pilot)

| Kode | Fitur | Prioritas |
|---|---|---|
| F1 | Daftar dan masuk dengan nomor ponsel (kode sekali pakai) | Wajib |
| F2 | Catat cepat tiga arus (penerimaan, biaya usaha, tarikan pemilik) | Wajib |
| F3 | Unggah mutasi QRIS (berkas CSV atau PDF dari penyedia) dan pemetaan otomatis ke penerimaan | Wajib |
| F4 | Penandaan uang keluar (biaya usaha atau tarikan pemilik) | Wajib |
| F5 | Ringkasan Arus Kas satu halaman (layar dan PDF) | Wajib |
| F6 | Uji Cicilan: normal, turun 15 persen, turun 30 persen | Wajib |
| F7 | Persetujuan berbagi: pilih penerima, cakupan periode, masa berlaku, cabut | Wajib |
| F8 | Koreksi catatan dengan jejak perubahan | Wajib |
| F9 | Mode luring: catat tanpa sinyal, sinkron saat tersambung | Wajib |
| F10 | Pengingat catat harian lewat notifikasi atau WhatsApp (opsional, atas izin) | Sebaiknya ada |
| F11 | Tampilan pendamping: status mencatat tanpa melihat nilai uang, kecuali diizinkan | Sebaiknya ada |

### 4.2 Di luar MVP

Integrasi langsung ke API bank atau penyedia QRIS, penilaian kredit, dompet atau penyimpanan uang, pembukuan akuntansi penuh (jurnal, neraca), pajak, dan pinjaman di dalam aplikasi.

## 5. Kebutuhan fungsional

### F2 Catat cepat
- Tiga tombol besar di layar utama: **Uang masuk**, **Biaya usaha**, **Ambil pribadi**.
- Alur: pilih arus, masukkan nominal dengan papan angka khusus, pilih kategori dari daftar pendek, simpan. Tanggal dan jam terisi otomatis dan dapat diubah.
- Nominal ditampilkan dalam format rupiah (Rp 1.250.000). Tidak ada desimal.
- Pembatalan satu ketukan (*undo*) selama 10 detik setelah simpan.
- Kategori awal biaya usaha: bahan baku, upah, sewa, listrik dan air, transportasi, lain-lain. Pelaku dapat menambah kategori.

### F3 Unggah mutasi QRIS
- Pelaku memilih berkas mutasi dari penyedia yang ia pakai. Aplikasi membaca tanggal, nominal, dan keterangan.
- Setiap baris masuk ke satu dari tiga status: penerimaan usaha, perlu ditandai, atau abaikan (bukan arus usaha).
- Baris yang meragukan tidak ditebak. Aplikasi menampilkannya sebagai antrean "Perlu ditandai" dan pelaku memutuskan.
- Unggahan ganda dideteksi lewat kombinasi tanggal, nominal, dan keterangan. Baris ganda dilewati dan dilaporkan.
- Format berkas yang didukung ditentukan pada validasi lapangan (bulan 0 sampai 3) setelah melihat berkas nyata dari pelaku. Tidak diasumsikan sebelumnya.

### F5 Ringkasan Arus Kas (satu halaman)
Isi halaman, berurutan:

1. Identitas usaha dan periode (misal 6 bulan terakhir) serta tanggal dibuat.
2. Rata-rata bulanan: penerimaan, biaya usaha, **selisih usaha** (penerimaan dikurangi biaya usaha).
3. Rata-rata tarikan pemilik per bulan, dan **sisa setelah tarikan**.
4. Grafik batang 6 bulan: penerimaan, biaya usaha, tarikan pemilik.
5. Bulan terendah dan bulan tertinggi.
6. Asal data: berapa persen penerimaan berasal dari mutasi unggahan dan berapa persen dari catatan manual.
7. Catatan batas: "Ringkasan ini dibuat pelaku dari catatannya sendiri. Bukan skor kredit dan bukan jaminan."

Aturan:
- Angka dari catatan manual diberi tanda berbeda dari angka dari unggahan.
- Halaman dikunci (tanda tangan hash) saat dibagikan, supaya penerima tahu isinya tidak berubah setelahnya.
- Ekspor: PDF A4 dan tautan baca-saja.

### F6 Uji Cicilan
- Masukan: nilai cicilan per bulan dan jumlah bulan. Opsional: bunga, untuk menghitung ulang cicilan.
- Tiga skenario: penjualan normal (rata-rata periode), turun 15 persen, turun 30 persen. Persentase dapat diubah pelaku.
- Biaya usaha diperlakukan sebagai tetap sebagian dan variabel sebagian. Pembagian awal adalah asumsi yang ditampilkan terang dan dapat diubah (nilai bawaan ditetapkan pada validasi lapangan).
- Keluaran per skenario: sisa uang setelah biaya usaha, tarikan pemilik, dan cicilan. Tiga status bahasa biasa: **Aman**, **Tipis**, **Tidak cukup**.
- Selalu ada kalimat: "Ini hitungan dari catatanmu. Bukan jaminan."
- Tidak ada rekomendasi "ambil" atau "jangan ambil" pinjaman.

### F7 Persetujuan berbagi
- Setiap pembagian adalah satu "izin": penerima, periode data, masa berlaku (bawaan 30 hari), dan tujuan.
- Pelaku dapat mencabut izin kapan saja. Setelah dicabut, tautan menampilkan "Izin dicabut" dan data tidak dapat dibuka lagi.
- Riwayat izin dan akses terlihat oleh pelaku (siapa membuka, kapan).
- Tidak ada izin yang aktif otomatis. Tidak ada kotak persetujuan yang sudah dicentang.

### F8 Koreksi
- Catatan dapat diubah atau dihapus oleh pelaku. Setiap perubahan menyimpan nilai lama, nilai baru, waktu, dan pelaku.
- Penyalur tidak dapat mengubah data. Bila penyalur menandai angka sebagai tidak sesuai, tanda itu muncul ke pelaku sebagai catatan, bukan mengubah angka.

### F9 Mode luring
- Catatan baru disimpan di perangkat dan diantre. Penanda "Menunggu sinkron" muncul di setiap baris yang belum terkirim.
- Konflik (satu catatan diubah di dua perangkat) diselesaikan dengan versi terbaru, dan versi lama tetap ada di jejak perubahan.

## 6. Alur dan aturan produk

```mermaid
flowchart LR
  A[Catat uang masuk, biaya, tarikan pribadi] --> C[Ringkas jadi Arus Kas]
  B[Unggah mutasi QRIS] --> D[Pelaku tandai baris yang meragukan] --> C
  C --> E[Uji Cicilan: normal, turun 15%, turun 30%]
  E --> F{Pelaku putuskan}
  F -->|Bagikan| G[Izin berbagi: penerima, periode, masa berlaku]
  F -->|Simpan sendiri| H[Tetap di perangkat pelaku]
  G --> I[Penyalur membaca satu halaman]
```

**Aturan penting**

| Aturan | Isi |
|---|---|
| R1 Tiga arus saja | Tidak ada arus keempat di MVP. Aplikasi menolak menambah jenis arus baru |
| R2 Pelaku memegang data | Penyalur hanya membaca salinan terkunci berdasarkan izin |
| R3 Tanpa tebakan senyap | Baris mutasi yang tidak pasti masuk antrean, tidak dimasukkan otomatis |
| R4 Asal angka terlihat | Setiap angka di ringkasan dapat ditelusuri ke catatan sumbernya |
| R5 Bahasa tanpa vonis | Tidak ada kata "layak", "tidak layak", "skor", atau "peringkat" di antarmuka |
| R6 Tanpa uang | Aplikasi tidak pernah memegang, menerima, atau mengirim uang |

## 7. UI dan UX

### 7.1 Prinsip

1. **Tiga ketukan.** Catat transaksi dari layar utama selesai maksimal tiga ketukan.
2. **Bahasa warung, bukan bahasa bank.** "Uang masuk", "Biaya usaha", "Ambil pribadi", bukan "kredit", "debit", "prive".
3. **Satu keputusan per layar.** Layar tidak menumpuk beberapa pilihan penting.
4. **Angka besar, penjelasan pendek.** Nominal selalu paling menonjol, penjelasan satu kalimat.
5. **Jujur tentang ketidakpastian.** Asumsi ditampilkan terang (lencana "Perkiraan"), bukan disembunyikan.
6. **Kendali di tangan pelaku.** Berbagi dan mencabut selalu satu langkah dari layar utama.
7. **Tahan sinyal buruk.** Semua fungsi catat bekerja tanpa jaringan.

### 7.2 Arah visual

Acuan: `DESIGN.md` Wise (satu acuan, tidak dicampur dengan acuan lain). Diambil: kanvas sage lembut, kartu putih berradius besar, satu warna aksi hijau limau, tipografi tebal untuk angka. Tidak diambil: nama, logo, dan huruf Wise Sans (milik pihak lain). TERANGKAS memakai wordmark sendiri.

Yang menjaga tampilan tidak terkesan generik buatan mesin:
- Hanya **satu** warna aksi. Tidak ada gradasi ungu, tidak ada kartu kaca (*glassmorphism*), tidak ada ikon emoji sebagai hiasan.
- Hierarki dibentuk oleh ukuran dan bobot huruf serta kontras permukaan, bukan oleh bayangan dan warna ramai.
- Ilustrasi hanya di keadaan kosong, dan berupa bentuk geometris sederhana.
- Salinan teks (*copy*) ditulis dalam bahasa sehari-hari yang spesifik, bukan slogan.

### 7.3 Token desain

**Warna**

| Token | Hex | Pakai untuk |
|---|---|---|
| `primary` | `#9FE870` | Satu tombol aksi utama per layar |
| `on-primary` | `#0E0F0C` | Teks di atas `primary` |
| `ink` | `#0E0F0C` | Teks utama dan judul |
| `body` | `#454745` | Teks sekunder |
| `mute` | `#868685` | Keterangan dan placeholder (hanya teks besar, kontras diperiksa) |
| `canvas` | `#FFFFFF` | Kartu |
| `canvas-soft` | `#E8EBE6` | Latar halaman |
| `primary-pale` | `#E2F6D5` | Kartu sorotan lembut, lencana aman |
| `positive` | `#2EAD4B` | Status sukses (jangan dipakai hijau merek untuk sukses) |
| `warning` / `warning-deep` | `#FFD11A` / `#B86700` | Status tipis, perlu perhatian |
| `negative` | `#D03238` | Kesalahan dan status tidak cukup |

Warna arus (grafik dan lencana), dibedakan juga oleh bentuk ikon agar tidak bergantung warna saja:

| Arus | Warna | Penanda bentuk |
|---|---|---|
| Uang masuk | `#2EAD4B` | panah turun ke dalam |
| Biaya usaha | `#B86700` | panah keluar |
| Ambil pribadi | `#38C8FF` | lingkaran dengan titik |

**Tipografi** (Inter; heading boleh Manrope 800 sebagai pengganti huruf Wise Sans)

| Token | Ukuran / bobot | Pakai untuk |
|---|---|---|
| `display-xl` | 40 px / 800 | Nominal utama ringkasan |
| `display-sm` | 28 px / 700 | Judul layar |
| `title` | 20 px / 600 | Judul kartu |
| `body` | 16 px / 400, jarak baris 24 px | Isi |
| `body-strong` | 16 px / 600 | Label, tombol |
| `caption` | 13 px / 400 | Keterangan (minimal 13 px) |

Angka memakai `font-variant-numeric: tabular-nums` supaya kolom sejajar.

**Spasi dan bentuk**: basis 4 px (4, 8, 12, 16, 24, 32, 48). Radius: kartu dan tombol 24 px, input 12 px, lencana pill. Target sentuh minimal 48 x 48 px.

### 7.4 Komponen

| Komponen | Aturan |
|---|---|
| Tombol utama | Latar `primary`, teks `ink`, radius 24, tinggi 52 px; satu per layar |
| Tombol sekunder | Latar `canvas-soft` |
| Tombol tersier | Garis tepi `ink` 1 px |
| Tombol arus (layar utama) | Tiga kartu besar, ikon + label, masing-masing 96 px tinggi |
| Papan angka | Papan sendiri, tombol 64 px, pemisah ribuan otomatis, tombol "000" |
| Kartu angka | Nominal `display-xl`, label di atas, perbandingan periode di bawah |
| Lencana status | Pill; **Aman** (hijau pale + teks `positive-deep`), **Tipis** (kuning), **Tidak cukup** (merah); selalu disertai kata, tidak hanya warna |
| Lencana "Perkiraan" | Garis putus-putus, untuk angka yang berasal dari asumsi |
| Antrean "Perlu ditandai" | Daftar kartu dengan dua tombol besar: Biaya usaha / Ambil pribadi, dan geser untuk abaikan |
| Lembar izin | Lembar bawah (*bottom sheet*) dengan penerima, periode, masa berlaku, tombol "Beri izin" |
| Toast | Satu baris, hilang 4 detik, dengan aksi "Batalkan" |
| Keadaan kosong | Bentuk geometris sederhana + satu kalimat + satu tombol |

### 7.5 Arsitektur informasi

```
Beranda
 ├─ Catat (tiga arus)
 ├─ Riwayat (daftar, saring per arus, edit, jejak perubahan)
 ├─ Ringkasan
 │    ├─ Arus Kas (satu halaman)
 │    └─ Uji Cicilan
 ├─ Bagikan (izin aktif, riwayat akses, cabut)
 └─ Akun (data saya, ekspor, hapus akun)
Mutasi QRIS (unggah, antrean "Perlu ditandai") ada di dalam Catat
```

Navigasi bawah (ponsel): **Beranda, Catat (tombol tengah menonjol), Ringkasan, Bagikan**. Akun lewat ikon profil di kanan atas.

### 7.6 Layar utama dan tata letaknya

**S1 Beranda**
- Atas: salam singkat dan nama usaha.
- Kartu "Bulan ini": selisih usaha dan sisa setelah tarikan, dengan perbandingan bulan lalu.
- Tiga tombol arus, besar.
- Kartu status: "3 baris menunggu ditandai" bila ada antrean.
- Tombol "Lihat ringkasan".

**S2 Catat satu transaksi**
- Judul arus terpilih, papan angka, kategori sebagai deretan *chip* (maksimal 6 terlihat), tanggal, tombol Simpan.

**S3 Unggah mutasi**
- Langkah 1: pilih berkas. Langkah 2: pratinjau (jumlah baris, rentang tanggal, baris ganda). Langkah 3: antrean "Perlu ditandai". Indikator langkah di atas.

**S4 Ringkasan Arus Kas**
- Kartu nominal, grafik 6 bulan, tabel kecil rata-rata, kotak "Asal data", catatan batas, tombol **Bagikan** (utama) dan **Unduh PDF** (sekunder).

**S5 Uji Cicilan**
- Dua masukan di atas (cicilan, bulan). Tiga kartu skenario berdampingan di desktop dan bertumpuk di ponsel, masing-masing dengan lencana status dan sisa uang.

**S6 Bagikan**
- Daftar izin aktif dan kedaluwarsa. Tombol "Beri izin baru". Setiap izin punya tombol "Cabut" yang jelas.

**S7 Koreksi**
- Detail catatan, riwayat perubahan, tombol "Ubah" dan "Hapus".

**S8 Tampilan penyalur (baca-saja, tanpa akun)**
- Ringkasan satu halaman, cap waktu, status izin, asal data. Tidak ada tombol ubah.

**S9 Tampilan pendamping**
- Daftar usaha dengan status "Mencatat minggu ini / Terlambat". Nilai uang disembunyikan kecuali pelaku mengizinkan.

### 7.7 Keadaan khusus (wajib dirancang)

| Keadaan | Perilaku |
|---|---|
| Luring | Pita atas "Tanpa sinyal, catatan disimpan di ponsel"; baris bertanda "Menunggu sinkron" |
| Data kurang | Ringkasan menolak dibuat bila data kurang dari 3 bulan, dengan pesan jelas dan tombol "Catat dulu" |
| Unggahan gagal | Pesan menyebut apa yang salah dan cara memperbaiki, tidak memakai kata "error" |
| Izin kedaluwarsa | Tautan menampilkan "Izin sudah berakhir" |
| Izin dicabut | Tautan menampilkan "Izin dicabut oleh pemilik" |
| Cicilan tidak cukup | Pesan netral, tanpa menyalahkan: "Pada skenario ini sisa uang kurang dari cicilan." |

### 7.8 Salinan teks (contoh nada)

- Tombol: "Uang masuk", "Biaya usaha", "Ambil pribadi", "Bagikan ke penyalur", "Cabut izin".
- Kosong: "Belum ada catatan. Mulai dari penjualan hari ini."
- Batas: "Ini hitungan dari catatanmu. Bukan jaminan kredit disetujui."
- Dilarang di antarmuka: "layak", "skor", "Anda hebat!", "Mari kita mulai perjalanan keuanganmu".

### 7.9 Aksesibilitas

- Kontras teks minimal 4,5:1 (3:1 untuk teks besar). Teks `mute` hanya untuk teks besar atau keterangan non-esensial.
- Target sentuh 48 px; jarak antartarget 8 px.
- Status tidak bergantung warna saja: selalu ada kata dan ikon.
- Dukungan pembaca layar (label ARIA untuk papan angka, grafik punya tabel alternatif).
- Ukuran teks mengikuti pengaturan perangkat sampai 200 persen tanpa memotong isi.
- Tidak ada gerak otomatis yang berulang; hormati `prefers-reduced-motion`.
- Bahasa: Indonesia; istilah asing ditulis miring di dokumen, di aplikasi dipadankan ke bahasa sehari-hari.

### 7.10 Gerak

Transisi 150 sampai 200 ms (ease-out), hanya untuk perubahan keadaan: geser lembar bawah, munculnya toast, perubahan angka. Tidak ada animasi hias.

## 8. Data, privasi, dan persetujuan

### 8.1 Model data (ringkas)

| Entitas | Atribut utama |
|---|---|
| `user` | id, nomor ponsel (terenkripsi), peran (pelaku, pendamping, penyalur), dibuat |
| `business` | id, user_id, nama usaha, jenis, kota |
| `entry` | id, business_id, arus (`in`, `cost`, `draw`), nominal (bilangan bulat rupiah), kategori, tanggal, sumber (`manual`, `qris_upload`), status (`ok`, `needs_tag`, `ignored`), dibuat, diubah |
| `entry_revision` | id, entry_id, nilai lama, nilai baru, waktu, pelaku |
| `upload` | id, business_id, nama berkas, rentang tanggal, jumlah baris, hash berkas |
| `share_grant` | id, business_id, penerima, periode_dari, periode_sampai, berlaku_sampai, tujuan, status, dicabut_pada |
| `share_access_log` | id, grant_id, waktu, penanda perangkat |
| `summary_snapshot` | id, business_id, grant_id, isi (terkunci), hash, dibuat |
| `simulation` | id, business_id, cicilan, bulan, skenario, hasil, dibuat |

### 8.2 Prinsip pelindungan data pribadi

- **Persetujuan eksplisit dan terpisah** untuk setiap tujuan: pencatatan, unggah mutasi, berbagi ke penerima tertentu.
- **Penarikan persetujuan** semudah pemberiannya. Tombol cabut izin ada di layar Bagikan.
- **Minimisasi:** hanya nominal, tanggal, kategori, dan keterangan baris yang perlu. Nomor rekening dan data kartu tidak disimpan. Bila berkas mutasi memuatnya, kolom itu dibuang saat pembacaan.
- **Tujuan terbatas:** data tidak dipakai untuk iklan dan tidak dijual.
- **Hak pelaku:** lihat, ekspor, koreksi, dan hapus akun beserta datanya.
- **Penyimpanan:** berkas mentah dihapus setelah baris terbaca (bawaan 7 hari). Catatan dihapus 30 hari setelah akun dihapus, kecuali kewajiban hukum menentukan lain.
- **Pendamping** hanya melihat status mencatat. Nilai uang hanya terlihat bila pelaku memberi izin.

Rujukan hukum yang dijadikan dasar rancangan, dan wajib diverifikasi bunyinya oleh penulis atau penasihat hukum sebelum pilot: Undang-Undang Pelindungan Data Pribadi (Pasal 9 tentang penarikan persetujuan, sebagaimana dirujuk di esai) serta ketentuan OJK terkait pelindungan konsumen. Dokumen ini bukan nasihat hukum.

### 8.3 Keamanan

| Area | Kontrol |
|---|---|
| Autentikasi | Nomor ponsel + kode sekali pakai; sesi pendek dengan perpanjangan; batas percobaan |
| Transportasi | TLS di semua koneksi |
| Penyimpanan | Enkripsi saat disimpan untuk kolom sensitif; kunci dikelola terpisah dari basis data |
| Pemisahan data | Setiap kueri dibatasi `business_id` (kontrol akses tingkat baris) |
| Tautan berbagi | Token acak panjang, kedaluwarsa, dapat dicabut; baca-saja |
| Integritas ringkasan | Hash isi ringkasan disimpan dan ditampilkan di halaman penerima |
| Audit | Log akses berbagi dan jejak perubahan catatan tidak dapat dihapus pelaku biasa |
| Unggahan | Batas ukuran berkas, pemindaian jenis berkas, penguraian di lingkungan terisolasi |

## 9. Arsitektur teknis dan kebutuhan non-fungsional

### 9.1 Usulan tumpukan (dapat diganti)

| Lapisan | Usulan | Alasan |
|---|---|---|
| Klien | PWA (TypeScript, React atau Svelte), service worker, penyimpanan lokal IndexedDB | Tanpa pasang dari toko aplikasi, dapat jalan luring |
| API | TypeScript (Node) atau Python (FastAPI) | Tim kecil, ekosistem luas |
| Basis data | PostgreSQL dengan kontrol akses tingkat baris | Data relasional dan kuat untuk audit |
| Penyimpanan berkas | Penyimpanan objek, bucket privat | Berkas mutasi sementara |
| Antrean | Antrean kerja ringan untuk penguraian mutasi | Unggahan tidak memblokir klien |
| Pengiriman kode sekali pakai | Penyedia SMS atau WhatsApp | Verifikasi nomor |
| Hosting | Wilayah terdekat (Indonesia bila tersedia), dengan cadangan harian | Latensi dan kepatuhan |

### 9.2 Diagram arsitektur

```mermaid
flowchart TB
  subgraph Klien
    A[PWA pelaku] --> B[IndexedDB: antrean luring]
  end
  A -->|TLS| C[API]
  C --> D[(PostgreSQL)]
  C --> E[Penyimpanan berkas privat]
  C --> F[Antrean kerja: penguraian mutasi]
  F --> D
  C --> G[Pembuat ringkasan: PDF + hash]
  H[Penyalur: tautan baca-saja] -->|token izin| C
  I[Pendamping] -->|status saja| C
```

### 9.3 Non-fungsional

| Aspek | Sasaran rancangan (asumsi, diuji saat pilot) |
|---|---|
| Kinerja | Layar utama interaktif di bawah 3 detik pada ponsel kelas menengah dengan jaringan 3G cepat |
| Ukuran | Muatan awal di bawah 300 KB terkompresi |
| Ketersediaan | 99 persen per bulan selama pilot |
| Luring | Seluruh fungsi catat tanpa jaringan |
| Cadangan | Harian, simpan 30 hari, uji pemulihan sebelum pilot |
| Kompatibilitas | Android 9 ke atas (Chrome), iOS 15 ke atas (Safari), layar 360 px ke atas |
| Lokalisasi | Bahasa Indonesia, format rupiah dan tanggal Indonesia |
| Pengamatan | Log galat tanpa data pribadi; metrik pemakaian agregat |
| Biaya | Dicatat per bulan selama pilot; angka anggaran di esai adalah asumsi |

## 10. Metrik, pilot, dan risiko

### 10.1 Rancangan pilot

| Tahap | Bulan | Kegiatan | Keluaran |
|---|---|---|---|
| Validasi lapangan | 0 sampai 3 | Wawancara sekitar 15 pelaku: proporsi QRIS dan tunai, bentuk berkas mutasi, cara mencatat sekarang | Proporsi QRIS dan tunai; format berkas nyata |
| Prototipe | 3 sampai 6 | Bangun MVP; uji guna dengan sekitar 10 pelaku | Daftar perbaikan; MVP stabil |
| Pilot | 6 sampai 18 | 30 UMKM mencatat selama 12 bulan | Data pemakaian, ringkasan terbentuk |
| Evaluasi | 18 sampai 24 | Analisis dan laporan | Laporan evaluasi |
| Keputusan | 24 | Lanjut, ubah, atau henti | Keputusan tertulis |

### 10.2 Peristiwa yang diukur

`entry_created`, `upload_parsed`, `queue_item_tagged`, `summary_generated`, `summary_shared`, `grant_revoked`, `simulation_run`, `weekly_active`. Semua diukur per usaha, dilaporkan agregat, tanpa nominal.

### 10.3 Risiko

| Risiko | Dampak | Penanganan |
|---|---|---|
| Pelaku berhenti mencatat | Ringkasan kosong | Catat tiga ketukan; pengingat atas izin; pendamping memantau status |
| Tarikan pemilik dicatat tidak jujur | Ringkasan terlalu baik | Tanda asal data; penyalur melihat proporsi catatan manual; penjelasan di orientasi |
| Penyalur menolak membaca ringkasan | Nilai produk turun | Libatkan penyalur sejak validasi; bentuk satu halaman ringkas |
| Format mutasi beragam | Penguraian gagal | Validasi dengan berkas nyata; antrean manual sebagai cadangan |
| Persetujuan data disalahpahami | Pelanggaran kepercayaan | Lembar izin bahasa sederhana; riwayat akses terlihat |
| Angka skenario tidak mewakili | Keputusan keliru | Asumsi terlihat dan dapat diubah; label "Perkiraan" |
| Kebocoran data | Kerugian pelaku | Kontrol bagian 8.3; tidak menyimpan nomor rekening |

### 10.4 Kriteria henti (selaras dengan esai)

Pilot dihentikan atau diubah bila: kurang dari separuh usaha mencatat teratur setelah 6 bulan pilot, atau ringkasan tidak pernah dibaca penyalur manapun, atau terjadi insiden data yang tidak dapat dipulihkan.

## 11. Peta jalan dan pertanyaan terbuka

### 11.1 Peta jalan

| Rilis | Isi |
|---|---|
| 0.1 | Prototipe klik (desain) untuk uji guna |
| 0.5 | F1, F2, F4, F9 (catat dan luring) |
| 1.0 (MVP pilot) | Seluruh F1 sampai F9 |
| 1.1 | F10 pengingat, F11 tampilan pendamping |
| Setelah keputusan bulan 24 | Evaluasi integrasi langsung penyedia QRIS dan format pembagian baku untuk penyalur |

### 11.2 Pertanyaan terbuka

1. Format berkas mutasi yang dipakai pelaku nyata (CSV, PDF, tangkapan layar)? Menentukan penguraian F3.
2. Bentuk ringkasan yang dianggap cukup oleh penyalur setempat? Perlu wawancara dengan minimal satu penyalur.
3. Pembagian biaya tetap dan variabel bawaan untuk Uji Cicilan.
4. Dasar hukum persis untuk persetujuan dan retensi; perlu verifikasi Pasal dan peraturan turunannya.
5. Siapa pengelola aplikasi setelah pilot (kampus, dinas, atau lembaga lain)?
6. Penyedia pengiriman kode sekali pakai dan biayanya.
7. Perlu tidaknya izin atau pendaftaran tertentu bagi aplikasi yang memproses data keuangan pelaku, dan bagaimana kedudukannya bila penyalur menerima ringkasan.

## Lampiran A. Daftar periksa desain sebelum serah

- [ ] Satu tombol utama per layar.
- [ ] Tidak ada warna hijau merek dipakai sebagai tanda sukses.
- [ ] Setiap status memuat kata, bukan hanya warna.
- [ ] Teks 13 px ke atas, kontras diperiksa.
- [ ] Semua fungsi catat diuji tanpa jaringan.
- [ ] Tidak ada kata terlarang: layak, skor, peringkat.
- [ ] Setiap angka di ringkasan dapat ditelusuri ke catatan sumber.
