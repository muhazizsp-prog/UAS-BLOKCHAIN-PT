# Laporan Praktikum 10 — Membaca Data Smart Contract (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (`totalBatch`, `admin`, `getDetailBatch`)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---



## Tahap 1: Menyiapkan ABI Smart Contract `PharmaTrace`
Mengambil minimal *human-readable ABI* sesuai fungsi baca yang benar-benar ada di `PharmaTrace.sol` (`totalBatch`, `admin`, `waktuSekarangWIB`, dan `getDetailBatch`) di dalam `app.js`:

```javascript
const abi = [
  'function totalBatch() view returns (uint256)',
  'function admin() view returns (address)',
  'function waktuSekarangWIB() view returns (string)',
  'function getDetailBatch(uint256 _idBatch) view returns (tuple(uint256 idBatch, string namaProduk, uint256 jumlahProduk, int256 suhuPenyimpanan, string lokasiSaatIni, string status, string namaPemilik, uint256 tanggalKedaluwarsa, string kedaluwarsaWIB, bool sudahKedaluwarsa))'
];
```
**Hasil (Potongan ABI pada `app.js`):**
![alt text](<Cuplikan layar 2026-12-11 073404.png>)

---

## Tahap 2 & 2B: Update `index.html` dan Hubungkan Contract di `app.js`
Menambahkan elemen tampilan di `index.html` (`status`, `btnMuat`, `jumlah`, `admin`, `btnRefresh`, dan `daftar`) dengan urutan `<script>` CDN Ethers v6 sebelum `app.js`, lalu menghubungkan instance `ethers.Contract(alamatKontrak, abi, provider)` di `app.js`.

**Hasil (Kode `index.html` terbaru):**
![alt text](<Cuplikan layar 2026-12-11 073441.png>)

---

## Tahap 3: Membaca Satu Data On-Chain (`muatStatus`)
Mengimplementasikan fungsi `muatStatus()` pada tombol **Muat Status Batch #1** dengan status *loading* (`"Memuat..."`), pengecekan `totalBatch()`, pemanggilan `kontrak.getDetailBatch(1)`, serta pemformatan nilai `BigInt` menggunakan `.toString()`.

**Hasil (Tampilan Web setelah klik Muat Status Batch #1):**
![alt text](<Cuplikan layar 2026-12-10 205154.png>)

---

## Tahap 4: Dashboard Banyak Data Secara Paralel (`muatDashboard` + `Promise.all`)
Membangun daftar ID secara dinamis dari `totalBatch()` (tanpa hardcode array ID), lalu memanggil `kontrak.getDetailBatch(id)` secara paralel menggunakan `Promise.all` untuk merender kartu seluruh batch obat saat tombol **Refresh Dashboard** diklik.

**Hasil (Dashboard menampilkan 3 kartu batch obat on-chain):**
![alt text](<Cuplikan layar 2026-12-11 064038.png>)

---

## Tahap 5: Format Nilai & Penanganan Error (`muatAman`)
Menambahkan validasi jaringan (`net.chainId !== 31337n`), blok `try/catch` untuk menangani error jika kontrak belum di-deploy atau jaringan salah, serta pemformatan `BigInt` (`.toString()` dan `ethers.formatEther()`).

**Hasil (uji penanganan error):**
![alt text](image-1.png)

![alt text](<Cuplikan layar 2026-12-11 073542.png>)

---

## Checklist Kriteria Tugas Pertemuan 10
- [x] Dashboard menampilkan minimal 2–3 data langsung dari smart contract `PharmaTrace` (tidak hardcode di HTML).
- [x] Daftar batch dibangun dinamis dari `totalBatch()` on-chain.
- [x] Status *loading* (`"Memuat..."`) tampil saat proses baca dan tombol **Refresh Dashboard** memuat ulang data terbaru.
- [x] Nilai `BigInt` diformat dengan `.toString()` dan `ethers.formatEther()`.
- [x] Error jaringan salah (`chainId !== 31337n`) dan kontrak belum terpasang ditangani dengan pesan yang jelas.
