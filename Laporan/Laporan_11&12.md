# Laporan Praktikum 11–12 (Gabungan) — Menulis & Live Event Smart Contract (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (`tambahBatchObat`, `updateLogistik`, `transferKepemilikan`, & Live Event)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---

## Tahap 0: Persiapan Node Lokal, Deploy, MetaMask, & Frontend
1. Menjalankan `npx hardhat node` di Terminal 1 dan men-deploy `PharmaTrace` pada Terminal 2:
```powershell
npx hardhat run scripts/deploy.js --network localhost
```
2. Memastikan MetaMask berada di jaringan **Hardhat Local** (Chain ID `31337`) dengan **Account #0** (Admin & pemilik awal batch).
3. Menjalankan frontend (`index.html`, `app.js`, dan `global.css`) dari folder `dAPP` pada Terminal 3:
```powershell
npx serve .
```

**Hasil (Tampilan Dashboard Awal & Koneksi Wallet):**
![alt text](image-12.png)

---

## Tahap 1: Tambah Batch Obat Baru (`tambahBatchObat`)
Mendaftarkan batch obat baru menggunakan akun Admin (**Account #0**) dengan validasi input form sebelum transaksi dikirim, status transaksi bertahap (*signing → pending → confirmed*), serta pembaruan otomatis dashboard dan pilihan dropdown batch.

**Hasil (Form Tambah Batch Berhasil + Hash Transaksi):**
![alt text](image-13.png)

![alt text](image-14.png)

![alt text](image-15.png)

---

## Tahap 2: Update Logistik & Status Batch (`updateLogistik`)
Mengubah lokasi dan status batch (`0–5` sesuai enum `StatusProduk`) menggunakan `kontrak.connect(signer)`. Setelah transaksi terkonfirmasi (`receipt.status === 1`), dashboard otomatis me-refresh data terbaru dari blockchain.

**Hasil (Status Berhasil + Hash & Kartu Dashboard Berubah Otomatis):**
![alt text](image-16.png)

![alt text](image-17.png)

![alt text](image-18.png)

---

## Tahap 3: Transfer Kepemilikan (`transferKepemilikan`) & Uji Dua Akun
Memindahkan kepemilikan batch dari **Account #0** ke **Account #1** beserta nama pemilik barunya, serta menguji aturan `onlyPemilik` (ketika Account #0 mencoba mengubah logistik batch yang sudah ditransfer, transaksi ditolak dengan pesan jelas).

**Hasil (Transfer Berhasil & Uji Revert Akun Bukan Pemilik):**
![alt text](image-19.png)

![alt text](image-20.png)

![alt text](image-21.png)

### Lacak Rantai Kepemilikan per Batch (`getRantaiKepemilikan` & `cekRantaiKepemilikan`)
Menampilkan seluruh riwayat perpindahan pemilik untuk batch yang dipilih dari dropdown beserta waktu WIB dan status verifikasi keutuhan rantai (`Terverifikasi Utuh`).

**Hasil (Lacak Rantai Kepemilikan Batch):**
![alt text](image-22.png)


---

## Tahap 4: Muat Histori Event (`queryFilter`) & Filter Indexed per Batch
Memuat histori event `StatusDiperbarui` dari blok `0` hingga `"latest"` saat halaman dibuka (`for...of + await`), serta menyaring feed berdasarkan `idBatch` menggunakan parameter `indexed` (`kontrak.filters.StatusDiperbarui(idPilih)`).

**Hasil (Histori Event & Filter per Batch):**
![alt text](image-23.png)

---

## Tahap 5: Live Feed Real-Time (`kontrak.on`) & Lepas Listener (`kontrak.off`)
Memasang listener `kontrak.on` untuk event `BatchDibuat`, `StatusDiperbarui`, dan `KepemilikanDitransfer` dengan guard `listenerAktif` agar item baru langsung muncul di bagian atas feed tanpa menekan refresh, serta melepas listener pada `beforeunload` menggunakan `kontrak.off()` agar tidak terjadi duplikasi saat reload.

**Hasil (Live Feed Sebelum & Sesudah Transaksi Tanpa Refresh):**
![alt text](image-24.png)

![alt text](image-25.png)

---

## Checklist Kriteria Tugas Gabungan 11–12
- [x] Form tulis lengkap (`tambahBatchObat`, `updateLogistik`, `transferKepemilikan`) berfungsi dan mengubah state on-chain.
- [x] Status transaksi bertahap (*signing → pending → confirmed / gagal*) beserta hash transaksi tampil di UI.
- [x] Dashboard otomatis me-refresh setelah transaksi terkonfirmasi.
- [x] Validasi input, penolakan pengguna (*reject*), dan *revert* kontrak ditangani dengan pesan jelas.
- [x] Live Feed menampilkan histori (`queryFilter`), event baru real-time (`kontrak.on`), filter `indexed` per batch, dan melepas listener (`kontrak.off`) saat halaman ditutup.
- [x] `index.html`, `app.js`, dan `global.css` terbaru sudah di-push ke repositori GitHub kelompok.
