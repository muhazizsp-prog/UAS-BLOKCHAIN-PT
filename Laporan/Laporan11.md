# Laporan Praktikum 11 — Menulis ke Smart Contract (PharmaTrace dApp)

**Mata Kuliah:** Teknologi & Rekayasa Blockchain  
**Dosen Pengampu:** Mohamad Firdaus, M.Kom.  
**Proyek Smart Contract:** PharmaTrace (`updateLogistik`)

## Anggota Kelompok
- Muhammad Aziz Susilo Purnomo (2530801095)
- Muhammad Suyuthi Yahya (2530801098)
- Muhammad Toro Haikal (2530801086)
- Wildan Wahid Muttaqin (2530801091)

---


## Tahap 1: Menghubungkan Contract ke Signer
Menambahkan fungsi tulis `updateLogistik(uint256 _idBatch, string _lokasiBaru, uint8 _kodeStatus)` ke dalam ABI, lalu menghubungkan instance contract ke `signer` (`kontrakTulis = kontrak.connect(signer)`) setelah pengguna melakukan **Connect Wallet**.

**Hasil (Potongan ABI & `kontrak.connect(signer)` pada `app.js`):**
![alt text](image-2.png)

![alt text](image-3.png)

![alt text](image-4.png)



---

## Tahap 2: Membuat Form Input di `index.html`
Menambahkan form **Update Logistik & Status Batch** pada `index.html` yang berisi pilihan batch (`pilihBatch`), input lokasi baru (`lokasiBaru`), pilihan status `0–5` (`pilihStatus`), tombol **Kirim Transaksi** (`btnKirim`), serta teks status transaksi (`elTx`).

**Hasil (Kode form pada `index.html`):**
![alt text](image-5.png)

---

## Tahap 3 & 4: Kirim Transaksi, Status Bertahap, & Refresh Dashboard Otomatis
Mengirim transaksi melalui `kontrakTulis.updateLogistik(id, lokasiBaru, kodeStatus)`, menampilkan status bertahap (`Menunggu tanda tangan di MetaMask...` → `Transaksi dikirim, menunggu konfirmasi...` → `Berhasil! Hash: 0x...`), menunggu konfirmasi dengan `await tx.wait()`, lalu memanggil `await muatDashboard()` secara otomatis saat `receipt.status === 1`.

**Hasil (Pop-up Konfirmasi MetaMask & Status Berhasil + Hash + Dashboard Berubah):**

![alt text](image-6.png)


![alt text](image-8.png)



![alt text](image-9.png)
---

## Tahap 5: Validasi Input & Penanganan Error
Menangani input kosong sebelum transaksi dikirim, penolakan transaksi oleh pengguna (`e.code === 4001 || e.code === 'ACTION_REJECTED'` → `"Transaksi dibatalkan pengguna."`), serta error *revert* dari smart contract di dalam blok `try/catch`.

**Hasil (Uji Validasi Input Kosong / Penolakan Transaksi):**
![alt text](image-10.png)

![alt text](image-11.png)

---

## Checklist Kriteria Tugas Pertemuan 11
- [x] Form mengubah minimal 1 data di smart contract `PharmaTrace` (`updateLogistik`).
- [x] Status transaksi tampil bertahap (*signing → pending → confirmed/gagal*) beserta **hash transaksi**.
- [x] Dashboard otomatis me-refresh data terbaru dari blockchain setelah transaksi terkonfirmasi.
- [x] Validasi input kosong, penolakan pengguna (*reject*), dan *revert* ditangani dengan pesan yang jelas.
