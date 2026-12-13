# Laporan Praktikum 14–15 (Gabungan) — IPFS & Deployment Sepolia (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (`simpanDokumen`, `getDokumenBatch`, `DokumenDitautkan`, & Deployment Sepolia)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---

## Ringkasan Tautan & Alamat Deployment Sepolia
- **Link Publik Frontend (Netlify):** `[ISI_LINK_NETLIFY]`
- **Alamat Contract Sepolia:** `[ISI_ALAMAT_CONTRACT_SEPOLIA]`
- **Link Etherscan Terverifikasi:** `https://sepolia.etherscan.io/address/[ISI_ALAMAT_CONTRACT_SEPOLIA]`
- **Akun Pengujian Sepolia A (Admin/Produsen):** `0x6790f44c153C1E831e6bb28d44950438C2c7D1D5`
- **Akun Pengujian Sepolia B (Penerima Transfer):** `0x38B4F...1F506`

---

# Bagian A — Penyimpanan Terdesentralisasi (IPFS Lokal)

Di Laporan=14.md

# Bagian B — Deployment Sepolia & Hosting Publik

## Tahap 7: Akun Pengujian Baru & Faucet Sepolia
1. Membuat 2 akun MetaMask baru khusus praktikum Sepolia (**Sepolia Akun A** `0x6790f...7D1D5` dan **Sepolia Akun B** `0x38B4F...1F506`), terpisah dari akun Hardhat lokal.
2. Mengaktifkan jaringan **Sepolia** (Chain ID `11155111`) di MetaMask dan meminta `0.05 SepoliaETH` dari Google Cloud Web3 Sepolia Faucet ke Akun A (hash faucet: `0x1d63b2a521fbf33c0f3934a615d896a0b2329552...`), lalu mentransfer `0.01 SepoliaETH` ke Akun B.

**Hasil (Faucet Berhasil & Saldo SepoliaETH di MetaMask):**

![alt text](image-46.png)

![alt text](image-45.png)

---

## Tahap 8: Konfigurasi Hardhat Sepolia (`.env`, `.gitignore`, `hardhat.config.ts`)
1. Memasang plugin verifikasi dan `dotenv`:
```powershell
npm install --save-dev @nomicfoundation/hardhat-verify dotenv
```
2. Menyiapkan file `.env` berisi `SEPOLIA_RPC_URL`, `SEPOLIA_PRIVATE_KEY`, dan `ETHERSCAN_API_KEY`, serta memastikan `.env`, `node_modules/`, `artifacts/`, dan `cache/` tercantum di `.gitignore` agar tidak ter-push ke GitHub.
3. Mengonfigurasi jaringan `sepolia` dan `verify.etherscan` pada `hardhat.config.ts`, lalu menjalankan `npx hardhat build`.

**Hasil (Kompilasi Sukses & Struktur `.gitignore`):**
![alt text](image-47.png)

![alt text](image-48.png)

---

## Tahap 9–10: Deploy ke Sepolia & Verifikasi Etherscan
1. Men-deploy `PharmaTrace` ke jaringan Sepolia:
```powershell
npx hardhat run scripts/deploy.ts --network sepolia
```
   - **Alamat Contract Sepolia:** `[ISI_ALAMAT_CONTRACT_SEPOLIA]`
   - **Hash Transaksi Deploy:** `[ISI_HASH_DEPLOY_SEPOLIA]`
2. Memverifikasi source code di Etherscan:
```powershell
npx hardhat verify --network sepolia [ISI_ALAMAT_CONTRACT_SEPOLIA]
```
3. Memeriksa di `sepolia.etherscan.io` bahwa tab **Contract** menampilkan source code `PharmaTrace.sol` dengan centang hijau terverifikasi dan tab **Read Contract** menampilkan `totalBatch = 0`.

**Hasil (Output Deploy & Halaman Contract Terverifikasi di Etherscan):**
![alt text](image-50.png)

![alt text](image-49.png)

---

## Tahap 11: Update Frontend & Deploy Statis ke Netlify Drop
Menyiapkan folder khusus berisi 3 file (`index.html`, `app.js`, `global.css`) dengan penyesuaian `app.js` untuk Sepolia:
1. Mengganti `alamatKontrak` menjadi `[ISI_ALAMAT_CONTRACT_SEPOLIA]`.
2. Mengubah `providerBaca` dari `http://127.0.0.1:8545` ke RPC publik Sepolia (`https://ethereum-sepolia-rpc.publicnode.com`).
3. Mengubah validasi `chainId` pada `dapatkanKontrakTulis()` dari `31337n` menjadi `11155111n`.
4. Mengunggah folder 3 file ke **Netlify Drop** hingga memperoleh link publik `[ISI_LINK_NETLIFY]`.

**Hasil (Halaman dApp Aktif di Link Publik Netlify):**
![alt text](image-52.png)

---

## Tahap 12: Uji End-to-End dari Link Publik Netlify
Menjalankan alur lengkap langsung dari `[ISI_LINK_NETLIFY]` pada jaringan **Sepolia** menggunakan dua akun pengujian:
1. **Daftar Batch (`tambahBatchObat` — Akun A):** `[ISI_HASH_TAMBAH_BATCH]`
2. **Update Logistik (`updateLogistik` — Akun A):** `[ISI_HASH_UPDATE_1]`
3. **Transfer Kepemilikan (`transferKepemilikan` — Akun A → Akun B):** `[ISI_HASH_TRANSFER]`
4. **Update Logistik oleh Pemilik Baru (`updateLogistik` — Akun B):** `[ISI_HASH_UPDATE_2]`
5. **Tautkan Dokumen IPFS (`simpanDokumen` — Akun B):** `[ISI_HASH_SIMPAN_DOKUMEN]`
6. Memastikan kartu batch, link IPFS, filter Live Feed, dan data di tab **Read Contract** Etherscan (`totalBatch() = 1`, `getDokumenBatch(1)`) semuanya sinkron.

**Hasil (Dashboard, Live Feed, & Link IPFS dari Link Publik Netlify):**
![alt text](image-53.png)

![alt text](<Cuplikan layar 2026-12-12 235856.png>)

![alt text](image-54.png)

![alt text](image-55.png)

![alt text](image-56.png)
---

## Jawaban Latihan Modul 14–15
1. **Alur penuh Sepolia dua akun:** Kepemilikan batch berpindah saat fungsi `transferKepemilikan` dikonfirmasi di jaringan Sepolia; setelah itu modifier `onlyPemilik` menolak transaksi dari Akun A karena `daftarBatch[_idBatch].pemilik` kini bernilai alamat Akun B. CID berpindah dari off-chain ke on-chain saat `simpanDokumen` dieksekusi oleh Akun B dan tercatat di event `DokumenDitautkan`.
2. **Revert yang disengaja di Sepolia:** Ketika akun bukan pemilik mencoba memanggil `updateLogistik` atau `simpanDokumen`, kontrak me-revert dengan pesan `"Anda bukan pemilik batch ini!"`. Transaksi yang gagal tetap memakai gas karena node/validator Sepolia tetap mengeksekusi bytecode hingga titik `require` sebelum mengembalikan state.
3. **Bukti content addressing:** Mengubah 1 byte pada file (`Katakan` → `Katakan.`) menghasilkan CID berbeda total (`bafkreihan...` vs `bafkreigp...`). Kedua CID dapat disimpan berurutan di `dokumenBatch` dan versi lama tetap dapat diakses lewat gateway IPFS.
4. **Membaca Etherscan:** Pada halaman transaksi `simpanDokumen` di `sepolia.etherscan.io`, status tercatat **Success**, tab **Logs** menampilkan event `DokumenDitautkan` lengkap dengan argumen `idBatch`, `cid`, `namaDokumen`, dan `pengunggah`, serta tab **Read Contract** pada `getDokumenBatch(1)` mengembalikan CID yang sama persis.

---

## Checklist Kriteria Tugas Modul 14–15
- [x] Dokumen pendukung terunggah ke IPFS (Pinata) berstatus **Pinned**, CID tersimpan on-chain via `simpanDokumen`, dan link gateway berfungsi.
- [x] Contract `PharmaTrace.sol` ter-deploy di testnet **Sepolia** dan terverifikasi di **Etherscan**.
- [x] Frontend (`index.html`, `app.js`, `global.css`) aktif di link publik **Netlify** dengan `alamatKontrak` Sepolia dan validasi `chainId === 11155111n`.
- [x] Pengujian end-to-end dua akun berjalan penuh dari link publik beserta catatan hash transaksi.
- [x] Repositori GitHub diperbarui (`contracts/`, `scripts/`, frontend, `.gitignore`, laporan `.md`) **tanpa** menyertakan `.env` maupun `node_modules/`.
