# TERANGKAS

Buku kas web untuk pemilik usaha mikro. Pisahkan uang masuk, biaya usaha, dan pengambilan pribadi. Periksa mutasi QRIS atau kiriman kasir sebelum menghitungnya, uji cicilan, lalu bagikan salinan ringkasan baca-saja dengan izin yang dapat dicabut.

## Demo untuk juri

Buka [demo TERANGKAS](https://terangkas.onrender.com/demo) atau pilih **Coba demo tanpa kunci** di halaman masuk. Demo memuat data contoh, termasuk transaksi kasir di antrean IoT. Gunakan data contoh saat menguji unggahan dan pencatatan.

Perubahan demo tersimpan sementara dalam sesi browser dan terpisah dari buku kas pemilik. Pratinjau salinan ringkasan dapat dibuka dari sesi yang membuatnya. Sesi demo bisa dimulai kembali setelah layanan dimulai ulang.

## Menjalankan aplikasi

Gunakan Node.js 24.

```sh
npm ci
npm start
```

Buka http://localhost:3000. Mode lokal tanpa `OWNER_KEY` membuka satu usaha contoh dan menyimpan perubahan di berkas `.terangkas-data.json`. Ganti lokasi berkas dengan `TERANGKAS_DATA` bila diperlukan. Setelah aplikasi pernah dibuka, pencatatan manual dapat dilanjutkan saat luring di perangkat yang sama.

## Deploy ke Render

Buat Blueprint dari repo ini. `render.yaml` menyediakan web service, PostgreSQL privat, dan pemeriksaan kesehatan di `/health`. Paket PostgreSQL `basic-256mb` berbayar. Salin nilai `OWNER_KEY` dari pengaturan Environment service di Render untuk masuk sebagai pemilik. Simpan `DEVICE_TOKEN` di konfigurasi kasir atau simulator. Keduanya rahasia. Data produksi dimulai kosong dan dipisahkan dari data demo lokal.

## Uji perangkat kasir

```sh
npm run device:simulate -- 65000 penjualan-001
```

Dalam pengujian, buka **Perangkat IoT → Periksa transaksi**, cocokkan nominal, lalu pilih **Catat sebagai uang masuk**. Jalankan perintah dua kali dengan ID yang sama untuk menguji deduplikasi. Pengulangan menghasilkan satu baris antrean. Ini adalah simulasi pengirim dan dapat digunakan sebelum perangkat fisik tersedia.

Pengirim nyata menggunakan HTTPS ke `POST /api/device/events` dengan header `Authorization: Bearer <DEVICE_TOKEN>` dan `Content-Type: application/json`. Set `TERANGKAS_URL` dan `DEVICE_TOKEN` untuk mengarahkan simulator ke layanan yang telah dideploy.

```json
{
  "device_id": "kasir-01",
  "event_id": "penjualan-001",
  "amount": 65000,
  "occurred_at": "2026-12-07T10:15:00+07:00"
}
```

Kirim hanya setelah kasir mengonfirmasi transaksi. Simpan ID peristiwa yang sama saat perangkat mengulang pengiriman setelah gangguan jaringan. Status `201` berarti masuk antrean. Status `200` dengan `duplicate: true` berarti transaksi tersebut sudah diterima. Aplikasi baru menghitung angka setelah pemilik menerima baris antrean. Hubungkan API pada keluaran transaksi terkonfirmasi dari perangkat atau gateway yang digunakan. Firmware dan pemetaan protokol perangkat mengikuti perangkat yang dipilih.

## Cakupan versi ini

Aplikasi menggunakan satu pemilik dan satu buku kas per deployment. Tampilan pendamping menyajikan status mencatat melalui akun pemilik. Akses pihak luar menggunakan tautan ringkasan baca-saja. Bidang penerima mencatat tujuan izin. Pembuka tautan tercatat sebagai waktu akses, tanpa verifikasi identitas pembuka.

Impor QRIS menggunakan CSV dengan kolom `tanggal,jenis,nominal,catatan,referensi`. Contoh format dapat diunduh di layar Unggah QRIS. Ringkasan bisa disimpan lewat dialog cetak browser. Pilih periode yang berisi catatan minimal tiga bulan. Gunakan data contoh untuk presentasi dan pengujian awal.

## Materi penggunaan dan presentasi

- [Panduan penggunaan visual](output/pdf/panduan-visual-terangkas.pdf)
- [Video demo dengan narasi Indonesia](output/video/demo-terangkas-dan-integrasi-iot.mp4) dan [subtitel](output/video/terangkas-subtitle-id.srt)
- [Paket 24 mockup ponsel](output/mockup/mockup-mobile-terangkas.zip)
- [Mockup ponsel dan desktop untuk esai](output/mockup/terangkas-mobile-pc-untuk-esai.png)
