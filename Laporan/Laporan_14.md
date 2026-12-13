# Laporan Praktikum 14 — Penyimpanan Terdesentralisasi (IPFS) (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (`simpanDokumen`, `getDokumenBatch`, `DokumenDitautkan`, & Integrasi IPFS Pinata)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---

## Tahap 0: Persiapan Node Lokal, Deploy, MetaMask, Pinata, & Batch Awal
1. Menjalankan `npx hardhat node` di Terminal 1 dan men-deploy `PharmaTrace.sol` pada Terminal 2:
```powershell
npx hardhat run scripts/deploy.js --network localhost
```
2. Memastikan MetaMask berada di jaringan **Hardhat Local** (Chain ID `31337`) dengan **Account #0** (Admin) serta sudah login ke akun **Pinata** (atau IPFS Desktop) dan menyiapkan dokumen pendukung kelompok (PDF/JPG).
3. Menjalankan frontend (`index.html`, `app.js`, dan `global.css`) pada Terminal 3:
```powershell
npx serve .
```
4. Mendaftarkan minimal 1 batch obat awal melalui `tambahBatchObat` karena `simpanDokumen` mewajibkan batch sudah terdaftar (`batchValid`).

**Hasil (Dashboard Awal, Koneksi Wallet, & Batch Awal Terdaftar):**
![alt text](image-30.png)

![alt text](image-31.png)

---

## Tahap 1: Upload Dokumen ke IPFS (Pinata) & Uji Dua Gateway
1. Mengunggah dokumen pendukung kelompok ke Pinata Web UI (`Upload -> File`) dan memastikan status file menjadi **Pinned**.
2. Menyalin CID dokumen (contoh: `bafkrei...` / `bafybei...`) dan menguji akses melalui dua gateway berbeda:
   - Gateway Pinata: `https://chocolate-necessary-manatee-419.mypinata.cloud/ipfs/<CID>`
   - Gateway Publik: `https://ipfs.io/ipfs/<CID>`

**Hasil (Status Pinned di Pinata & Dokumen Terbuka di Gateway):**
![alt text](image-32.png)

---

## Tahap 2: Struktur Penyimpanan CID di `PharmaTrace.sol` & Deploy Ulang
Pada `PharmaTrace.sol`, penautan dokumen IPFS sudah diimplementasikan menggunakan:
- `struct DokumenBatch` (`cid`, `namaDokumen`, `pengunggah`, `waktuWIB`) dan `mapping(uint => DokumenBatch[]) private dokumenBatch`.
- Event `DokumenDitautkan(uint256 indexed idBatch, string cid, string namaDokumen, address pengunggah)`.
- Fungsi tulis `simpanDokumen(uint _idBatch, string memory _cid, string memory _namaDokumen)` dengan pengaman `batchValid(_idBatch)` dan `onlyPemilik(_idBatch)` (bukan `onlyOwner`, melainkan pemilik batch saat ini) serta fungsi baca `getDokumenBatch(uint _idBatch)`.
- Memastikan kontrak sudah dikompilasi ulang (`npx hardhat compile`), di-deploy ulang, dan `alamatKontrak` pada `app.js` sudah diperbarui.

**Hasil (Kompilasi, Deploy Contract, & Alamat Kontrak Terbaru di `app.js`):**
![alt text](image-33.png)

![alt text](image-34.png)

![alt text](image-35.png)

---

## Tahap 3: Simpan CID On-Chain (`simpanDokumen`) & Uji Kasus Revert
Mengirim transaksi penautan CID dari form **Dokumen Batch Terdesentralisasi (IPFS)** menggunakan `dapatkanKontrakTulis()` (signer MetaMask) dengan status bertahap (*signing → pending → confirmed / gagal*), serta menguji tiga skenario *revert* yang disengaja:
1. **Batch belum ada (`_idBatch` di luar jangkauan):** revert dengan pesan `"Batch obat tidak ditemukan!"`.
2. **Akun bukan pemilik batch (uji dengan Account #1):** revert dengan pesan `"Anda bukan pemilik batch ini!"`.
3. **CID atau nama dokumen kosong:** ditolak oleh validasi form di UI maupun `require` di kontrak (`"CID IPFS tidak boleh kosong!"`).

**Hasil (Transaksi `simpanDokumen` Berhasil + Hash & Uji Revert):**
![alt text](image-36.png)

![alt text](image-38.png)


![alt text](image-37.png)

---

## Tahap 4: Tampilkan Link Gateway IPFS di Dashboard (`getDokumenBatch`) & Live Feed (`DokumenDitautkan`)
1. Fungsi `muatDokumen()` membaca daftar dokumen dari `kontrakBaca.getDokumenBatch(idBatch)`, mengekstrak CID murni dengan `bersihkanCid()`, menyaring teks melalui `escapeHtml()`, dan merender tautan **Buka di IPFS** menuju `GATEWAY_IPFS`.
2. Fungsi `muatFeed()` dan listener `kontrakBaca.on('DokumenDitautkan', handlerDokumen)` menampilkan aktivitas penautan dokumen secara real-time di Live Feed tanpa reload halaman, terurut berdasarkan nomor blok dan indeks log bersama event `BatchDibuat`, `StatusDiperbarui`, dan `KepemilikanDitransfer`.

**Hasil (Daftar Dokumen IPFS di Dashboard & Item Feed `DokumenDitautkan`):**
![alt text](image-39.png)

![alt text](image-40.png)
---

## Tahap 5: Verifikasi Integritas, Content Addressing (Ubah 1 Byte), & Revisi Dokumen
1. Memastikan CID pada URL gateway yang terbuka sama persis dengan CID yang tampil di dashboard dan yang tersimpan di smart contract (`getDokumenBatch`).
2. Menguji sifat *content addressing*: mengubah 1 byte pada salinan dokumen lalu mengunggah ulang ke Pinata menghasilkan **CID baru yang berbeda**. Saat CID baru ditautkan lewat `simpanDokumen`, daftar dokumen menampilkan versi terbaru sementara CID lama tetap dapat dibuka sebagai jejak versi.

**Hasil (Perbandingan CID Asli vs Salinan 1-Byte & Akses Multi-Gateway):**
![alt text](image-41.png)

![alt text](image-44.png)

![alt text](image-42.png)

![alt text](image-43.png)
---

## Jawaban Latihan Modul 14
1. **Alur penuh satu batch + dokumen:** CID berpindah dari off-chain ke on-chain pada langkah pemanggilan `simpanDokumen(idBatch, cid, namaDokumen)` yang dikonfirmasi melalui MetaMask. Link di dashboard dapat dipercaya karena CID-nya dibaca langsung dari state smart contract (`getDokumenBatch`) dan cocok dengan sidik jari hash file di IPFS.
2. **Revert yang disengaja:**
   - Batch belum ada → `"Batch obat tidak ditemukan!"`
   - Bukan pemilik batch → `"Anda bukan pemilik batch ini!"`
   - CID kosong → `"CID IPFS tidak boleh kosong!"`
3. **Bukti content addressing:** Perubahan 1 byte pada file menghasilkan CID berbeda di Pinata. Setelah `simpanDokumen` dipanggil lagi, `dokumenBatch[idBatch]` menyimpan riwayat kedua CID tersebut sehingga dokumen terbaru tampil dan versi lama tetap dapat diakses lewat gateway.
4. **Perbandingan item feed `DokumenDitautkan` vs `StatusDiperbarui`:** Keduanya sama-sama memuat nomor blok dan hash transaksi dari log event; perbedaannya terletak pada detail argumen—`StatusDiperbarui` menampilkan `statusBaru` dan `lokasiBaru`, sedangkan `DokumenDitautkan` menampilkan `namaDokumen` dan `cid` dokumen IPFS.
5. **Dampak jika event `DokumenDitautkan` dihapus:** Fungsi penyimpanan (`simpanDokumen`) dan pembacaan kartu dokumen (`getDokumenBatch`) tetap berjalan normal karena state tetap tersimpan di `dokumenBatch`. Namun, riwayat penautan dokumen tidak akan tercatat di Live Feed (`queryFilter` maupun `kontrak.on`), sehingga jejak audit kapan dan oleh siapa CID ditautkan tidak muncul di feed aktivitas.

---

## Checklist Kriteria Tugas Modul 14
- [x] Minimal 1 dokumen pendukung kelompok terunggah ke IPFS (Pinata) dan berstatus **Pinned**.
- [x] CID dokumen tersimpan on-chain melalui transaksi `simpanDokumen` (bukan hardcode) dan link gateway tampil di dashboard.
- [x] Item feed `DokumenDitautkan` tampil secara real-time tanpa refresh halaman dan terintegrasi dengan filter per batch.
- [x] Verifikasi integritas terbukti: link terbuka di gateway, CID di link cocok dengan CID on-chain, dan uji ubah 1 byte menghasilkan CID berbeda.
- [x] Kode `PharmaTrace.sol`, `index.html`, `app.js`, `global.css`, dan laporan Praktikum 14 sudah di-push ke repositori GitHub kelompok.
