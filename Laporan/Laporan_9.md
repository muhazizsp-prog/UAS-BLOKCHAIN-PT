# Laporan Praktikum 9 — Integrasi Frontend Web3 (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (Sistem Pelacakan Rantai Pasok Obat & Vaksin)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---

## Bagian A: Wireframe UI/UX Dasar
Rancangan tampilan aplikasi dan alur pengguna dari menekan tombol **Connect Wallet** hingga data dari smart contract tampil di halaman web:

[images/01-wireframe.png]

---

## Bagian B: Persiapan & Setup Hardhat (Lampiran A)

### Langkah 1: Cek Versi Node.js dan npm
Memastikan Node.js (LTS v18+) dan npm sudah terpasang di PowerShell:
```powershell
node --version
npm --version
```
**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 050338.png>) 


![alt text](<Cuplikan layar 2026-12-10 050348.png>)

### Langkah 2: Buat Folder Proyek, Instalasi, dan Inisialisasi Hardhat
Membuat proyek baru, menginstal Hardhat, lalu memilih template **A TypeScript Hardhat project using Mocha and Ethers.js**:
```powershell
npm init -y
npm install --save-dev hardhat
npx hardhat --init
```
**Hasil:**

![alt text](<Cuplikan layar 2026-12-10 050411.png>) 


![alt text](<Cuplikan layar 2026-12-10 050440.png>)

![alt text](<Cuplikan layar 2026-12-10 050803.png>) 

![alt text](<Cuplikan layar 2026-12-10 051930.png>)

### Langkah 3: Masukkan File `.sol` dari Remix dan Compile
Memindahkan file `PharmaTrace.sol` hasil unduhan dari Remix IDE ke dalam folder `contracts/`, lalu melakukan kompilasi:
```powershell
npx hardhat compile
```
**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 054149.png>) 

![alt text](<Cuplikan layar 2026-12-10 052058.png>)

### Langkah 4: Menyalakan Blockchain Lokal (`npx hardhat node`)
Menjalankan node Hardhat lokal pada `http://127.0.0.1:8545` di Terminal 1 (dibiarkan tetap berjalan selama praktikum):
```powershell
npx hardhat node
```
**Hasil:**
![alt text](image.png)

### Langkah 5: Membuat Skrip Deploy dan Deploy Smart Contract
Membuat file `scripts/deploy.js` untuk `PharmaTrace`, lalu men-deploy ke jaringan `localhost` pada Terminal 2:
```powershell
npx hardhat run scripts/deploy.js --network localhost
```
**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 054518.png>)

---

## Bagian C: Persiapan MetaMask & Jaringan Lokal (Tahap 1)

### Langkah 6: Pasang Ekstensi MetaMask & Buat Wallet Praktikum
Memasang ekstensi MetaMask di browser dan membuat dompet khusus praktikum (seed phrase disimpan aman dan tidak dibagikan).

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132417.png>)

### Langkah 7: Tambah Jaringan Custom `Hardhat Local`
Menambahkan jaringan baru di MetaMask dengan konfigurasi:
- **Network Name:** `Hardhat Local`
- **RPC URL:** `http://127.0.0.1:8545`
- **Chain ID:** `31337`
- **Currency Symbol:** `ETH`

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132528.png>)

### Langkah 8: Import Akun Hardhat ke MetaMask
Mengimpor *Private Key* akun pengujian dari output `npx hardhat node` ke MetaMask sehingga saldo lokal terisi `10000 ETH`.

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132546.png>)

---

## Bagian D: Pembuatan Frontend dApp & Pengujian (Tahap 2, 3, & 4)

### Langkah 9: Membuat File `index.html`
Membuat folder proyek frontend (terpisah dari Hardhat) dan membuat file `index.html` yang memuat Ethers.js v6 CDN serta elemen antarmuka (`btnConnect`, `address`, `saldo`, dan `status`).

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132630.png>)

### Langkah 10: Membuat File `app.js` (Connect Wallet & Baca Data `PharmaTrace`)
Membuat file `app.js` untuk meminta izin koneksi MetaMask (`eth_requestAccounts`), membaca `address` dan `saldo` ETH, serta memanggil fungsi baca (`totalBatch`, `admin`, `waktuSekarangWIB`) dari alamat kontrak `PharmaTrace` hasil deploy.

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132717.png>) 

![alt text](<Cuplikan layar 2026-12-10 132649.png>)

### Langkah 11: Menjalankan Server Lokal (`npx serve .`)
Menjalankan frontend melalui server lokal pada Terminal 3 di dalam folder frontend (bukan dibuka langsung lewat `file://`):
```powershell
npx serve .
```
**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132749.png>)

### Langkah 12: Pengujian di Browser (`Connect Wallet` & Tampilan Data)
Membuka `http://localhost:3000` di browser, menekan tombol **Connect Wallet**, menyetujui koneksi di pop-up MetaMask, hingga **Address**, **Saldo ETH**, dan **Data Kontrak PharmaTrace** tampil di halaman web.

**Hasil:**
![alt text](<Cuplikan layar 2026-12-10 132807.png>)
