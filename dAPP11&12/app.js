// ===== Elemen Tampilan =====
const elDaftar = document.getElementById('daftar');
const elJumlah = document.getElementById('jumlah');
const elAdmin = document.getElementById('admin');
const elPanen = document.getElementById('elPanen');
const elTx = document.getElementById('elTx');
const elTransfer = document.getElementById('elTransfer');
const elFeed = document.getElementById('elFeed');

// ===== Konfigurasi Contract PharmaTrace =====
// PASTIKAN sama persis dengan alamat deploy terakhirmu di Terminal 2
const alamatKontrak = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const abi = [
  'function totalBatch() view returns (uint256)',
  'function admin() view returns (address)',
  'function getDetailBatch(uint256 _idBatch) view returns (tuple(uint256 idBatch, string namaProduk, uint256 jumlahProduk, int256 suhuPenyimpanan, string lokasiSaatIni, string status, string namaPemilik, uint256 tanggalKedaluwarsa, string kedaluwarsaWIB, bool sudahKedaluwarsa))',
  'function getRantaiKepemilikan(uint256 _idBatch) view returns (tuple(string namaPemilik, string waktu)[])',
  'function cekRantaiKepemilikan(uint256 _idBatch) view returns (bool rantaiUtuh, address[] urutanPemilik)',
  'function tambahBatchObat(string _namaProduk, uint256 _jumlahProduk, int256 _suhuPenyimpanan, string _lokasi, string _tanggalKedaluwarsa)',
  'function updateLogistik(uint256 _idBatch, string _lokasiBaru, uint8 _kodeStatus)',
  'function transferKepemilikan(uint256 _idBatch, address _pemilikBaru, string _namaPemilikBaru)',
  'event BatchDibuat(uint256 indexed idBatch, string namaProduk, address pemilik)',
  'event StatusDiperbarui(uint256 indexed idBatch, string statusBaru, string lokasiBaru)',
  'event KepemilikanDitransfer(uint256 indexed idBatch, address indexed dari, address indexed ke, string namaPemilikBaru)'
];

let provider = null;
let kontrak = null;

function siapkanKontrak() {
  if (!window.ethereum) {
    alert('MetaMask tidak terdeteksi. Pasang dulu ekstensinya.');
    return false;
  }
  if (!provider) {
    provider = new ethers.BrowserProvider(window.ethereum);
    kontrak = new ethers.Contract(alamatKontrak, abi, provider);
  }
  return true;
}

async function dapatkanKontrakTulis() {
  if (!siapkanKontrak()) throw new Error('MetaMask tidak tersedia');
  const signer = await provider.getSigner();
  return kontrak.connect(signer);
}

function setStatusTx(el, tahap, pesan) {
  el.className = 'tx tx-' + tahap;
  el.innerText = pesan;
}

function singkat(teks) {
  const s = String(teks);
  return s.length > 14 ? s.slice(0, 6) + '...' + s.slice(-4) : s;
}

// ===== Connect Wallet =====
async function hubungkanWallet() {
  if (!siapkanKontrak()) return;
  try {
    const akun = await provider.send('eth_requestAccounts', []);
    const alamat = akun[0];
    const saldo = await provider.getBalance(alamat);
    document.getElementById('address').innerText = alamat;
    document.getElementById('saldo').innerText = ethers.formatEther(saldo) + ' ETH';
  } catch (e) {
    document.getElementById('address').innerText = 'Gagal connect — cek MetaMask.';
    console.error(e);
  }
}
document.getElementById('btnConnect').onclick = hubungkanWallet;

// ===== Cek Jaringan & Muat Ringkasan + Dashboard =====
async function muatAman() {
  if (!siapkanKontrak()) return;
  try {
    const net = await provider.getNetwork();
    if (net.chainId !== 31337n) {
      elDaftar.innerText = 'Pindah ke jaringan Hardhat Local dulu.';
      return;
    }
    const [jumlah, adminAddr] = await Promise.all([kontrak.totalBatch(), kontrak.admin()]);
    elJumlah.innerText = jumlah.toString();
    elAdmin.innerText = adminAddr;
  } catch (e) {
    elDaftar.innerText = 'Gagal membaca: cek alamat contract, ABI, dan hardhat node.';
    console.error(e);
  }
}

async function muatDashboard() {
  if (!siapkanKontrak()) return;
  elDaftar.innerText = 'Memuat...';
  try {
    const total = Number(await kontrak.totalBatch());
    elJumlah.innerText = total.toString();
    if (total === 0) {
      elDaftar.innerText = 'Belum ada batch obat yang terdaftar.';
      return;
    }
    const ids = Array.from({ length: total }, (_, i) => i + 1);
    const hasil = await Promise.all(ids.map((id) => kontrak.getDetailBatch(id)));
    elDaftar.innerHTML = hasil.map((b) =>
      `<div class="kartu">
        <strong>Batch #${b.idBatch.toString()}:${b.namaProduk}</strong> (${b.jumlahProduk.toString()} unit,${b.suhuPenyimpanan.toString()}°C)<br>
        Status: <b>${b.status}</b> | Lokasi: ${b.lokasiSaatIni} \vert{} Pemilik:${b.namaPemilik}<br>
        <small>Kedaluwarsa: ${b.kedaluwarsaWIB}</small>
      </div>`
    ).join('');
  } catch (e) {
    elDaftar.innerText = 'Gagal memuat dashboard.';
    console.error(e);
  }
}
document.getElementById('btnRefresh').onclick = muatDashboard;

// ===== Lacak Rantai Kepemilikan per Batch =====
async function muatRantaiKepemilikan() {
  if (!siapkanKontrak()) return;
  const id = document.getElementById('pilihRantaiBatch').value;
  const elRantai = document.getElementById('hasilRantai');
  if (!id) {
    elRantai.innerText = 'Belum ada batch untuk dilacak.';
    return;
  }
  elRantai.innerText = 'Memuat rantai kepemilikan...';
  try {
    const [riwayat, cek] = await Promise.all([
      kontrak.getRantaiKepemilikan(Number(id)),
      kontrak.cekRantaiKepemilikan(Number(id))
    ]);
    const statusUtuh = cek.rantaiUtuh ? 'Terverifikasi Utuh' : 'Perlu Pemeriksaan';
    elRantai.innerHTML =
      `<p><strong>Status Rantai Batch #${id}:</strong>${statusUtuh}</p>` +
      riwayat.map((r, idx) =>
        `<div class="kartu">
          <strong>Tahap ${idx + 1}:${r.namaPemilik}</strong><br>
          <small>Alamat: ${cek.urutanPemilik[idx]} \vert{} Waktu:${r.waktu}</small>
        </div>`
      ).join('');
  } catch (e) {
    elRantai.innerText = 'Gagal memuat rantai kepemilikan: ' + (e.reason || e.message);
    console.error(e);
  }
}
document.getElementById('btnRantai').onclick = muatRantaiKepemilikan;

// ===== Dropdown Dinamis =====
async function isiSemuaPilihanBatch() {
  if (!siapkanKontrak()) return;
  try {
    const total = Number(await kontrak.totalBatch());
    const pilih = document.getElementById('pilihBatch');
    const pilihTransfer = document.getElementById('pilihTransferBatch');
    const pilihRantai = document.getElementById('pilihRantaiBatch');
    const pilihFeed = document.getElementById('pilihFeedBatch');

    pilih.innerHTML = '';
    pilihTransfer.innerHTML = '';
    pilihRantai.innerHTML = '';
    pilihFeed.innerHTML = '<option value="">Semua batch</option>';

    for (let i = 1; i <= total; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = 'Batch #' + i;
      pilih.appendChild(opt);
      pilihTransfer.appendChild(opt.cloneNode(true));
      pilihRantai.appendChild(opt.cloneNode(true));
      pilihFeed.appendChild(opt.cloneNode(true));
    }
  } catch (e) {
    console.error(e);
  }
}

// ===== Tambah Batch Obat =====
async function kirimTambahBatch() {
  const nama = document.getElementById('namaProduk').value.trim();
  const jumlah = document.getElementById('jumlahProduk').value;
  const suhu = document.getElementById('suhuPenyimpanan').value;
  const lokasi = document.getElementById('lokasiAwal').value.trim();
  const exp = document.getElementById('tanggalKedaluwarsa').value.trim();

  if (!nama || !jumlah || Number(jumlah) <= 0 || suhu === '' || !lokasi || !exp) {
    setStatusTx(elPanen, 'gagal', 'Lengkapi semua kolom batch obat terlebih dahulu.');
    return;
  }
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elPanen, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.tambahBatchObat(nama, Number(jumlah), Number(suhu), lokasi, exp);
    setStatusTx(elPanen, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elPanen, 'confirmed', 'Berhasil! Batch terdaftar. Hash: ' + tx.hash);
      await muatDashboard();
      await isiSemuaPilihanBatch();
    } else {
      setStatusTx(elPanen, 'gagal', 'Gagal (revert).');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elPanen, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elPanen, 'gagal', 'Gagal mengirim: ' + (e.reason || 'pastikan memakai Account #0 (Admin) & format tanggal benar.'));
      console.error(e);
    }
  }
}
document.getElementById('btnDaftar').onclick = kirimTambahBatch;

// ===== Update Logistik & Status =====
async function kirimStatusAman() {
  const id = document.getElementById('pilihBatch').value;
  const lokasiBaru = document.getElementById('lokasiBaru').value.trim();
  const status = document.getElementById('pilihStatus').value;

  if (!id || !lokasiBaru || status === '') {
    setStatusTx(elTx, 'gagal', 'Pilih batch, isi lokasi baru, dan pilih status baru dulu.');
    return;
  }
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTx, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.updateLogistik(Number(id), lokasiBaru, Number(status));
    setStatusTx(elTx, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elTx, 'confirmed', 'Berhasil! Hash: ' + tx.hash);
      await muatDashboard();
    } else {
      setStatusTx(elTx, 'gagal', 'Gagal (revert) — cek aturan di contract.');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elTx, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elTx, 'gagal', 'Ditolak/Gagal: ' + (e.reason || 'pastikan akun MetaMask adalah pemilik batch saat ini.'));
      console.error(e);
    }
  }
}
document.getElementById('btnKirim').onclick = kirimStatusAman;

// ===== Transfer Kepemilikan =====
async function kirimTransfer() {
  const id = document.getElementById('pilihTransferBatch').value;
  const penerima = document.getElementById('penerimaBaru').value.trim();
  const namaPemilikBaru = document.getElementById('namaPemilikBaru').value.trim();

  if (!id || !penerima || !namaPemilikBaru) {
    setStatusTx(elTransfer, 'gagal', 'Pilih batch, isi alamat penerima, dan nama pemilik baru dulu.');
    return;
  }
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTransfer, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.transferKepemilikan(Number(id), penerima, namaPemilikBaru);
    setStatusTx(elTransfer, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elTransfer, 'confirmed', 'Berhasil! Kepemilikan pindah. Hash: ' + tx.hash);
      await muatDashboard();
    } else {
      setStatusTx(elTransfer, 'gagal', 'Gagal (revert) — cek aturan di contract.');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elTransfer, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elTransfer, 'gagal', 'Ditolak/Gagal: ' + (e.reason || 'pastikan akun aktif adalah pemilik batch & alamat valid.'));
      console.error(e);
    }
  }
}
document.getElementById('btnTransfer').onclick = kirimTransfer;

// ===== Histori, Filter Indexed, & Live Listener =====
function buatItemHtml(judul, detail, eventObj) {
  const log = eventObj?.log || eventObj;
  const blok = log?.blockNumber != null ? '#' + log.blockNumber : '-';
  const txHash = log?.transactionHash ? singkat(log.transactionHash) : '-';
  return `<div class="item">
    <div class="feed-judul">${judul}</div>
    <div class="feed-meta">${detail} &middot; Blok ${blok} &middot; tx${txHash}</div>
  </div>`;
}

function tambahKeFeedAtas(judul, detail, eventObj) {
  elFeed.insertAdjacentHTML('afterbegin', buatItemHtml(judul, detail, eventObj));
}

function tambahKeFeedBawah(judul, detail, eventObj) {
  elFeed.insertAdjacentHTML('beforeend', buatItemHtml(judul, detail, eventObj));
}

function handlerBatch(idBatch, namaProduk, pemilik, event) {
  tambahKeFeedAtas(`Batch #${idBatch.toString()} — Batch Baru Dibuat`, `${namaProduk} | Pemilik: ${singkat(pemilik)}`, event); }  function handlerStatus(idBatch, statusBaru, lokasiBaru, event) { tambahKeFeedAtas(`Batch #${idBatch.toString()} — ${statusBaru}`, `Lokasi: ${lokasiBaru}`, event);
}

function handlerPindah(idBatch, dari, ke, namaPemilikBaru, event) {
  tambahKeFeedAtas(`Batch #${idBatch.toString()} — Pindah Pemilik (${namaPemilikBaru})`, `Dari ${singkat(dari)} ke${singkat(ke)}`, event);
}

let listenerAktif = false;
function pasangListener() {
  if (listenerAktif || !siapkanKontrak()) return;
  kontrak.on('BatchDibuat', handlerBatch);
  kontrak.on('StatusDiperbarui', handlerStatus);
  kontrak.on('KepemilikanDitransfer', handlerPindah);
  listenerAktif = true;
}

async function muatFeed() {
  if (!siapkanKontrak()) return;
  try {
    elFeed.innerHTML = '';
    const lama = await kontrak.queryFilter('StatusDiperbarui', 0, 'latest');
    for (const e of lama) {
      tambahKeFeedBawah(`Batch #${e.args.idBatch.toString()} —${e.args.statusBaru}`, `Lokasi: ${e.args.lokasiBaru}`, e); } pasangListener(); } catch (e) { elFeed.innerText = 'Gagal memuat feed: cek alamat contract dan ABI.'; console.error(e); } }  async function muatFeedBatch(idPilih) { if (!siapkanKontrak()) return; try { const filter = idPilih ? kontrak.filters.StatusDiperbarui(Number(idPilih)) : kontrak.filters.StatusDiperbarui(); const hasil = await kontrak.queryFilter(filter, 0, 'latest'); elFeed.innerHTML = ''; for (const e of hasil) { tambahKeFeedBawah(`Batch #${e.args.idBatch.toString()} — ${e.args.statusBaru}`, `Lokasi: ${e.args.lokasiBaru}`, e);
    }
  } catch (e) {
    console.error(e);
  }
}
document.getElementById('btnFilterFeed').onclick = () => {
  muatFeedBatch(document.getElementById('pilihFeedBatch').value);
};

window.addEventListener('beforeunload', () => {
  if (kontrak && listenerAktif) {
    kontrak.off('BatchDibuat', handlerBatch);
    kontrak.off('StatusDiperbarui', handlerStatus);
    kontrak.off('KepemilikanDitransfer', handlerPindah);
    listenerAktif = false;
  }
});

// ===== Inisialisasi Awal =====
muatAman();
muatDashboard();
isiSemuaPilihanBatch();
muatFeed();
