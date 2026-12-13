# Laporan Audit Keamanan Dasar dApp — PharmaTrace

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Objek Audit:** `contracts/PharmaTrace.sol`, `test/Audit13.test.js`, serta frontend (`index.html`, `app.js`, `global.css`)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---

## 1. Inventaris Fungsi Tulis (`PharmaTrace.sol`)

| Fungsi | Boleh Dipanggil | Pengaman di Contract | Hasil Uji Akses |
|---|---|---|---|
| `tambahBatchObat` (baris 108) | Hanya `admin` | Modifier `onlyAdmin`, validasi nama/lokasi tidak kosong, jumlah > 0, tanggal kedaluwarsa > `block.timestamp` | Revert untuk bukan-admin (`"Akses ditolak: Hanya admin/produsen yang diizinkan!"`) |
| `updateLogistik` (baris 140) | Hanya `pemilik` batch saat ini | Modifier `batchValid`, `onlyPemilik`, `belumKedaluwarsa`, lokasi tidak kosong, `_kodeStatus < 6` | Revert untuk bukan-pemilik (`"Anda bukan pemilik batch ini!"`) |
| `transferKepemilikan` (baris 159) | Hanya `pemilik` batch saat ini | Modifier `batchValid`, `onlyPemilik`, `belumKedaluwarsa`, penerima != `address(0)`, penerima != `msg.sender`, nama penerima tidak kosong | Revert untuk bukan-pemilik (`"Anda bukan pemilik batch ini!"`) |

---

## 2. Daftar Temuan & Hasil Pengujian

### T1 — Status Terminal `Dibuang (5)` Masih Bisa Diubah Kembali (Sedang)
- **Bukti:** Sebelum perbaikan, `updateLogistik(1, "Pabrik Bandung", 0)` masih dapat mengubah batch yang sudah berstatus `Dibuang (5)` kembali menjadi `Diproduksi (0)`.
- **Rekomendasi:** Kunci status `Dibuang` di `updateLogistik` dengan `require(daftarBatch[_idBatch].status != StatusProduk.Dibuang, "Batch yang sudah dibuang tidak dapat diubah lagi!");`.
- **Perbaikan (Sebelum → Sesudah):**
  - *Sebelum:* `updateLogistik` hanya memeriksa `_kodeStatus < JUMLAH_STATUS`.
  - *Sesudah:* Ditambahkan `require` penolakan jika status batch saat ini sudah `StatusProduk.Dibuang` pada `contracts/PharmaTrace.sol`.
- **Status:** **Diperbaiki** — diuji ulang lewat `npx hardhat test test/Audit13.test.js` dan menghasilkan `6 passing`:

```text
  Audit 13 - Keamanan PharmaTrace
    ✔ bukan-admin DITOLAK tambahBatchObat (revert)
    ✔ bukan-pemilik DITOLAK updateLogistik (revert)
    ✔ bukan-pemilik DITOLAK transferKepemilikan (revert)
    ✔ pemilik BOLEH updateLogistik ke DalamPengiriman (1)
    ✔ pemilik BOLEH transferKepemilikan ke akun baru
    ✔ PERBAIKAN: status Dibuang (5) DITOLAK jika diubah lagi (revert)
```

![alt text](image-26.png)


![alt text](image-28.png)

---

### T2 — Status Non-Terminal Dapat Dilompati (Sedang)
- **Bukti:** `updateLogistik` tidak membatasi urutan transisi (misalnya `Diproduksi (0)` dapat langsung menuju `DiterimaApotek (2)` tanpa melewati `DalamPengiriman (1)`).
- **Rekomendasi:** Tambahkan validasi alur transisi status bila aturan bisnis mewajibkan tahapan berurutan.
- **Status:** **Ditunda** — dipertahankan sementara sesuai fleksibilitas skenario distribusi UTS saat ini; dicatat untuk pengembangan lanjutan.

---

### T3 — Reentrancy: Tidak Berlaku (Info, Bukan Temuan)
- **Bukti:** Pencarian pemanggilan eksternal menggunakan PowerShell:
```powershell
Select-String -Path contracts\PharmaTrace.sol -Pattern "\.transfer\(|\.call\(|payable"
```
Menghasilkan **`0` baris**. Kontrak `PharmaTrace` tidak menyimpan saldo ETH dan tidak memanggil kontrak eksternal mana pun.
- **Rekomendasi:** Tidak diperlukan `ReentrancyGuard` selama kontrak tidak menambah fungsi penarikan dana atau pemanggilan eksternal.
- **Status:** Tidak perlu diperbaiki.

![alt text](image-27.png)

---

## 3. Audit UI, Alamat Contract, & Kebersihan Repositori
- **Alamat Contract:** `alamatKontrak` pada `app.js` sudah disesuaikan dengan hasil deploy terbaru di jaringan lokal Hardhat.
- **Kebersihan Repo:** Tidak ada *seed phrase*, *private key*, maupun file `.env` berisi kunci rahasia yang di-commit ke repositori.
- **Validasi Form & Pop-up MetaMask:** Input kosong ditolak langsung oleh frontend sebelum transaksi dibuat, dan setiap transaksi menampilkan konfirmasi pop-up MetaMask secara jelas.

![alt text](image-29.png)

---

## Checklist Pengumpulan Pertemuan 13
- [x] `laporan-audit.md` lengkap (inventaris 3 fungsi tulis + temuan + bukti + rekomendasi + status).
- [x] `test/Audit13.test.js` menguji revert bukan-admin/bukan-pemilik dengan string revert asli `PharmaTrace.sol`.
- [x] Minimal 1 temuan (`T1`) diperbaiki di `PharmaTrace.sol` dan seluruh test lulus (`6 passing`).
- [x] Repo GitHub kelompok diperbarui dengan `contracts/PharmaTrace.sol`, `test/Audit13.test.js`, `laporan-audit.md`, dan folder `images/`.
