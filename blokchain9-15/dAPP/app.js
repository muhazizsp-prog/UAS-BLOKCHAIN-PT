// ===== Elemen Tampilan =====
const elDaftar = document.getElementById('daftar');
const elJumlah = document.getElementById('jumlah');
const elAdmin = document.getElementById('admin');
const elWaktuWib = document.getElementById('waktuWib');
const elStatusWallet = document.getElementById('statusWallet');
const elBtnConnect = document.getElementById('btnConnect');
const elBtnConnectCard = document.getElementById('btnConnectCard');
const elPanen = document.getElementById('elPanen');
const elTx = document.getElementById('elTx');
const elTransfer = document.getElementById('elTransfer');
const elDokumen = document.getElementById('elDokumen');
const elDaftarDokumen = document.getElementById('daftarDokumen');
const elStatusLive = document.getElementById('statusLive');
const elFeed = document.getElementById('elFeed');

// ===== Konfigurasi Contract PharmaTrace & IPFS =====
const alamatKontrak = '0x2D87604FC4985cfef589c6e79aA07aDF132a5C4c';
const GATEWAY_IPFS = 'https://chocolate-necessary-manatee-419.mypinata.cloud/ipfs/';

const abi = [
  'function admin() view returns (address)',
  'function totalBatch() view returns (uint256)',
  'function waktuSekarangWIB() view returns (string)',
  'function getDetailBatch(uint256 _idBatch) view returns (tuple(uint256 idBatch, string namaProduk, uint256 jumlahProduk, int256 suhuPenyimpanan, string lokasiSaatIni, string status, string namaPemilik, uint256 tanggalKedaluwarsa, string kedaluwarsaWIB, bool sudahKedaluwarsa))',
  'function getRantaiKepemilikan(uint256 _idBatch) view returns (tuple(string namaPemilik, string waktu)[])',
  'function cekRantaiKepemilikan(uint256 _idBatch) view returns (bool rantaiUtuh, address[] urutanPemilik)',
  'function getDokumenBatch(uint256 _idBatch) view returns (tuple(string cid, string namaDokumen, address pengunggah, string waktuWIB)[])',
  'function tambahBatchObat(string _namaProduk, uint256 _jumlahProduk, int256 _suhuPenyimpanan, string _lokasi, string _tanggalKedaluwarsa)',
  'function updateLogistik(uint256 _idBatch, string _lokasiBaru, uint8 _kodeStatus)',
  'function transferKepemilikan(uint256 _idBatch, address _pemilikBaru, string _namaPemilikBaru)',
  'function simpanDokumen(uint256 _idBatch, string _cid, string _namaDokumen)',
  'event BatchDibuat(uint256 indexed idBatch, string namaProduk, address pemilik)',
  'event StatusDiperbarui(uint256 indexed idBatch, string statusBaru, string lokasiBaru)',
  'event KepemilikanDitransfer(uint256 indexed idBatch, address indexed dari, address indexed ke, string namaPemilikBaru)',
  'event DokumenDitautkan(uint256 indexed idBatch, string cid, string namaDokumen, address pengunggah)'
];

// Provider baca langsung ke Hardhat Local agar dashboard & feed bisa dimuat tanpa harus connect MetaMask dulu
const providerBaca = new ethers.JsonRpcProvider(
  "https://ethereum-sepolia-rpc.publicnode.com",
  undefined,
  { batchMaxCount: 1 }
);
const kontrakBaca = new ethers.Contract(alamatKontrak, abi, providerBaca);

let providerWallet = null;

function escapeHtml(teks) {
  return String(teks ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function bersihkanCid(nilai) {
  const teks = String(nilai ?? '').trim();
  const cocok = teks.match(/\/ipfs\/([^/?#]+)/i);
  return cocok ? cocok[1] : teks;
}

function singkat(teks) {
  const s = String(teks ?? '');
  return s.length > 14 ? s.slice(0, 6) + '...' + s.slice(-4) : s;
}

function ambilPesanError(err) {
  return err?.shortMessage || err?.reason || err?.info?.error?.message || err?.message || 'Terjadi kesalahan transaksi.';
}

function setStatusTx(el, tahap, pesan) {
  if (!el) return;
  el.className = 'tx tx-' + tahap;
  el.innerText = pesan;
}

async function dapatkanKontrakTulis() {
  if (!window.ethereum) {
    throw new Error('MetaMask tidak terdeteksi. Pasang dulu ekstensinya.');
  }
  providerWallet = new ethers.BrowserProvider(window.ethereum);
  const net = await providerWallet.getNetwork();
  if (net.chainId !== 11155111n) {
  throw new Error('Harap ubah jaringan MetaMask ke Sepolia Testnet (Chain ID 11155111).');
  }
  const signer = await providerWallet.getSigner();
  return new ethers.Contract(alamatKontrak, abi, signer);
}

// ===== Connect Wallet =====
async function hubungkanWallet() {
  if (!window.ethereum) {
    alert('MetaMask tidak terdeteksi. Pasang dulu ekstensinya.');
    return;
  }
  try {
    providerWallet = new ethers.BrowserProvider(window.ethereum);
    const akun = await providerWallet.send('eth_requestAccounts', []);
    const alamat = akun[0];
    const [saldo, net] = await Promise.all([
      providerWallet.getBalance(alamat),
      providerWallet.getNetwork()
    ]);

    document.getElementById('address').innerText = alamat;
    document.getElementById('saldo').innerText = ethers.formatEther(saldo) + ' ETH';

    if (elStatusWallet) {
      elStatusWallet.innerText = `${singkat(alamat)} (Chain ${net.chainId})`;
      elStatusWallet.classList.add('connected');
    }
    if (elBtnConnect) elBtnConnect.innerText = 'Terhubung';
    if (elBtnConnectCard) elBtnConnectCard.innerText = 'Terhubung';
  } catch (e) {
    document.getElementById('address').innerText = 'Gagal connect — cek MetaMask.';
    console.error(e);
  }
}
elBtnConnect.onclick = hubungkanWallet;
elBtnConnectCard.onclick = hubungkanWallet;

// ===== Dropdown Dinamis =====
function isiSemuaPilihanBatch(total) {
  const idSelects = [
    'pilihBatch',
    'pilihTransferBatch',
    'pilihRantaiBatch',
    'docIdBatch',
    'pilihDokumenBatch'
  ];

  const nilaiLama = {};
  for (const id of idSelects) {
    const el = document.getElementById(id);
    if (el) {
      nilaiLama[id] = el.value;
      el.innerHTML = '';
    }
  }

  const pilihFeed = document.getElementById('pilihFeedBatch');
  const feedLama = pilihFeed.value;
  pilihFeed.innerHTML = '<option value="">Semua batch</option>';

  if (total === 0) {
    for (const id of idSelects) {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '<option value="">Belum ada batch</option>';
    }
    return;
  }

  for (let i = 1; i <= total; i++) {
    for (const id of idSelects) {
      const el = document.getElementById(id);
      if (el) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = 'Batch #' + i;
        el.appendChild(opt);
      }
    }
    const optFeed = document.createElement('option');
    optFeed.value = String(i);
    optFeed.textContent = 'Batch #' + i;
    pilihFeed.appendChild(optFeed);
  }

  for (const id of idSelects) {
    const el = document.getElementById(id);
    if (el && nilaiLama[id] && Number(nilaiLama[id]) <= total) {
      el.value = nilaiLama[id];
    }
  }
  if (feedLama && Number(feedLama) <= total) {
    pilihFeed.value = feedLama;
  }
}

// ===== Muat Ringkasan & Dashboard =====
async function muatDashboard() {
  elDaftar.innerHTML = '<p class="muted">Memuat data batch...</p>';
  try {
    const [totalRaw, adminAddr, waktuWib] = await Promise.all([
      kontrakBaca.totalBatch(),
      kontrakBaca.admin(),
      kontrakBaca.waktuSekarangWIB()
    ]);

    const total = Number(totalRaw);
    elJumlah.innerText = total.toString();
    elAdmin.innerText = singkat(adminAddr);
    elAdmin.title = adminAddr;
    elWaktuWib.innerText = waktuWib;

    isiSemuaPilihanBatch(total);

    if (total === 0) {
      elDaftar.innerHTML = '<p class="muted">Belum ada batch obat yang terdaftar.</p>';
      return;
    }

    const ids = Array.from({ length: total }, (_, i) => i + 1);
    const hasil = await Promise.all(ids.map((id) => kontrakBaca.getDetailBatch(id)));

    elDaftar.innerHTML = hasil.map((b) => {
      const badgeExp = b.sudahKedaluwarsa
        ? '<span class="badge badge-danger">Kedaluwarsa</span>'
        : '<span class="badge badge-ok">Berlaku</span>';

      return `
        <div class="kartu">
          <strong>Batch #${b.idBatch.toString()}: ${escapeHtml(b.namaProduk)}</strong>
          <span class="badge badge-status">${escapeHtml(b.status)}</span><br>
          <span>Jumlah: <b>${b.jumlahProduk.toString()} unit</b> &middot; Suhu: <b>${b.suhuPenyimpanan.toString()}°C</b></span><br>
          <span>Lokasi: ${escapeHtml(b.lokasiSaatIni)} &middot; Pemilik: ${escapeHtml(b.namaPemilik)}</span><br>
          <small class="muted">Kedaluwarsa: ${escapeHtml(b.kedaluwarsaWIB)} ${badgeExp}</small>
        </div>
      `;
    }).join('');
  } catch (e) {
    elDaftar.innerHTML = `<p class="tx tx-gagal">Gagal membaca kontrak: ${escapeHtml(ambilPesanError(e))}</p>`;
    console.error(e);
  }
}
document.getElementById('btnRefresh').onclick = muatDashboard;

// ===== Lacak Rantai Kepemilikan per Batch =====
async function muatRantaiKepemilikan() {
  const id = document.getElementById('pilihRantaiBatch').value;
  const elRantai = document.getElementById('hasilRantai');
  if (!id) {
    elRantai.innerHTML = '<p class="muted">Belum ada batch untuk dilacak.</p>';
    return;
  }
  elRantai.innerHTML = '<p class="muted">Memuat rantai kepemilikan...</p>';
  try {
    const [riwayat, cek] = await Promise.all([
      kontrakBaca.getRantaiKepemilikan(Number(id)),
      kontrakBaca.cekRantaiKepemilikan(Number(id))
    ]);
    const statusUtuh = cek.rantaiUtuh
      ? '<span class="badge badge-ok">Terverifikasi Utuh</span>'
      : '<span class="badge badge-danger">Perlu Pemeriksaan</span>';

    elRantai.innerHTML =
      `<p><strong>Status Rantai Batch #${id}:</strong> ${statusUtuh}</p>` +
      riwayat.map((r, idx) =>
        `<div class="kartu">
          <strong>Tahap ${idx + 1}: ${escapeHtml(r.namaPemilik)}</strong><br>
          <small class="mono">Alamat: ${escapeHtml(cek.urutanPemilik[idx])}</small><br>
          <small class="muted">Waktu: ${escapeHtml(r.waktu)}</small>
        </div>`
      ).join('');
  } catch (e) {
    elRantai.innerHTML = `<p class="tx tx-gagal">Gagal memuat rantai kepemilikan: ${escapeHtml(ambilPesanError(e))}</p>`;
    console.error(e);
  }
}
document.getElementById('btnRantai').onclick = muatRantaiKepemilikan;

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

  const btn = document.getElementById('btnDaftar');
  btn.disabled = true;
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elPanen, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.tambahBatchObat(nama, Number(jumlah), Number(suhu), lokasi, exp);
    setStatusTx(elPanen, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elPanen, 'confirmed', 'Berhasil! Batch terdaftar. Hash: ' + tx.hash);
      document.getElementById('namaProduk').value = '';
      document.getElementById('jumlahProduk').value = '';
      document.getElementById('suhuPenyimpanan').value = '';
      document.getElementById('lokasiAwal').value = '';
      await muatDashboard();
    } else {
      setStatusTx(elPanen, 'gagal', 'Gagal (revert).');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elPanen, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elPanen, 'gagal', 'Gagal mengirim: ' + ambilPesanError(e));
      console.error(e);
    }
  } finally {
    btn.disabled = false;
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

  const btn = document.getElementById('btnKirim');
  btn.disabled = true;
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTx, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.updateLogistik(Number(id), lokasiBaru, Number(status));
    setStatusTx(elTx, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elTx, 'confirmed', 'Berhasil! Hash: ' + tx.hash);
      document.getElementById('lokasiBaru').value = '';
      document.getElementById('pilihStatus').value = '';
      await muatDashboard();
    } else {
      setStatusTx(elTx, 'gagal', 'Gagal (revert) — cek aturan di contract.');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elTx, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elTx, 'gagal', 'Ditolak/Gagal: ' + ambilPesanError(e));
      console.error(e);
    }
  } finally {
    btn.disabled = false;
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

  const btn = document.getElementById('btnTransfer');
  btn.disabled = true;
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elTransfer, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.transferKepemilikan(Number(id), penerima, namaPemilikBaru);
    setStatusTx(elTransfer, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elTransfer, 'confirmed', 'Berhasil! Kepemilikan pindah. Hash: ' + tx.hash);
      document.getElementById('penerimaBaru').value = '';
      document.getElementById('namaPemilikBaru').value = '';
      await muatDashboard();
    } else {
      setStatusTx(elTransfer, 'gagal', 'Gagal (revert) — cek aturan di contract.');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elTransfer, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elTransfer, 'gagal', 'Ditolak/Gagal: ' + ambilPesanError(e));
      console.error(e);
    }
  } finally {
    btn.disabled = false;
  }
}
document.getElementById('btnTransfer').onclick = kirimTransfer;

// ===== Dokumen IPFS =====
async function kirimDokumen() {
  const idBatch = document.getElementById('docIdBatch').value;
  const namaDokumen = document.getElementById('docNama').value.trim();
  const cid = bersihkanCid(document.getElementById('docCid').value);

  if (!idBatch || !namaDokumen || !cid) {
    setStatusTx(elDokumen, 'gagal', 'Pilih batch, isi nama dokumen, dan CID IPFS terlebih dahulu.');
    return;
  }

  const btn = document.getElementById('btnSimpanDok');
  btn.disabled = true;
  try {
    const kontrakTulis = await dapatkanKontrakTulis();
    setStatusTx(elDokumen, 'signing', 'Menunggu tanda tangan di MetaMask...');
    const tx = await kontrakTulis.simpanDokumen(Number(idBatch), cid, namaDokumen);
    setStatusTx(elDokumen, 'pending', 'Transaksi dikirim, menunggu konfirmasi...');
    const receipt = await tx.wait();
    if (receipt.status === 1) {
      setStatusTx(elDokumen, 'confirmed', `Berhasil! Dokumen ditautkan ke Batch #${idBatch}. Hash: ${tx.hash}`);
      document.getElementById('docNama').value = '';
      document.getElementById('docCid').value = '';
      await muatDokumen(idBatch);
    } else {
      setStatusTx(elDokumen, 'gagal', 'Gagal (revert) — pastikan akun aktif adalah pemilik batch.');
    }
  } catch (e) {
    if (e.code === 4001 || e.code === 'ACTION_REJECTED') {
      setStatusTx(elDokumen, 'gagal', 'Transaksi dibatalkan pengguna.');
    } else {
      setStatusTx(elDokumen, 'gagal', 'Gagal menautkan dokumen: ' + ambilPesanError(e));
      console.error(e);
    }
  } finally {
    btn.disabled = false;
  }
}
document.getElementById('btnSimpanDok').onclick = kirimDokumen;

async function muatDokumen(idBatchOverride) {
  const selectEl = document.getElementById('pilihDokumenBatch');
  const idBatch = Number(idBatchOverride || selectEl.value);
  if (!idBatch) {
    elDaftarDokumen.innerHTML = '<p class="muted">Belum ada batch tersedia.</p>';
    return;
  }
  if (idBatchOverride) selectEl.value = String(idBatchOverride);

  elDaftarDokumen.innerHTML = `<p class="muted">Memuat dokumen IPFS Batch #${idBatch}...</p>`;
  try {
    const daftar = await kontrakBaca.getDokumenBatch(idBatch);
    if (!daftar || daftar.length === 0) {
      elDaftarDokumen.innerHTML = `<p class="muted">Belum ada dokumen IPFS yang ditautkan pada Batch #${idBatch}.</p>`;
      return;
    }

    elDaftarDokumen.innerHTML = daftar.map((d, idx) => {
      const cidMurni = bersihkanCid(d.cid);
      const urlGateway = `${GATEWAY_IPFS}${encodeURIComponent(cidMurni)}`;
      return `
        <div class="kartu">
          <strong>${idx + 1}. ${escapeHtml(d.namaDokumen)}</strong><br>
          <small class="mono">CID: ${escapeHtml(cidMurni)}</small><br>
          <small class="muted">Diunggah oleh ${singkat(d.pengunggah)} &middot; ${escapeHtml(d.waktuWIB)}</small><br>
          <a href="${urlGateway}" target="_blank" rel="noopener noreferrer" class="btn-link" style="margin-top:8px; padding:6px 12px; font-size:0.84rem;">Buka di IPFS</a>
        </div>
      `;
    }).join('');
  } catch (e) {
    elDaftarDokumen.innerHTML = `<p class="tx tx-gagal">Gagal memuat dokumen: ${escapeHtml(ambilPesanError(e))}</p>`;
    console.error(e);
  }
}
document.getElementById('btnMuatDokumen').onclick = () => muatDokumen();

// ===== Histori, Filter Indexed, & Live Listener =====
function buatItemHtml(judul, detail, eventObj) {
  const log = eventObj?.log || eventObj;
  const blok = log?.blockNumber != null ? '#' + log.blockNumber : '-';
  const txHash = log?.transactionHash ? singkat(log.transactionHash) : '-';
  return `<div class="item">
    <div class="feed-judul">${judul}</div>
    <div class="feed-meta">${detail} &middot; Blok ${blok} &middot; tx ${txHash}</div>
  </div>`;
}

function formatEventItem(ev, tipe) {
  const args = ev.args;
  const blok = ev.blockNumber ?? ev.log?.blockNumber ?? 0;
  const idx = ev.index ?? ev.log?.index ?? 0;

  if (tipe === 'BatchDibuat') {
    return {
      blok,
      idx,
      html: buatItemHtml(
        `Batch #${args.idBatch.toString()} — Batch Baru Dibuat`,
        `${escapeHtml(args.namaProduk)} | Pemilik: ${singkat(args.pemilik)}`,
        ev
      )
    };
  }
  if (tipe === 'StatusDiperbarui') {
    return {
      blok,
      idx,
      html: buatItemHtml(
        `Batch #${args.idBatch.toString()} — ${escapeHtml(args.statusBaru)}`,
        `Lokasi: ${escapeHtml(args.lokasiBaru)}`,
        ev
      )
    };
  }
  if (tipe === 'KepemilikanDitransfer') {
    return {
      blok,
      idx,
      html: buatItemHtml(
        `Batch #${args.idBatch.toString()} — Pindah Pemilik (${escapeHtml(args.namaPemilikBaru)})`,
        `Dari ${singkat(args.dari)} ke ${singkat(args.ke)}`,
        ev
      )
    };
  }
  return {
    blok,
    idx,
    html: buatItemHtml(
      `Batch #${args.idBatch.toString()} — Dokumen Ditautkan (IPFS)`,
      `${escapeHtml(args.namaDokumen)} | CID: ${escapeHtml(singkat(args.cid))}`,
      ev
    )
  };
}

async function muatFeed(idPilih) {
  const idFilter = idPilih ? Number(idPilih) : null;
  try {
    const blokTerbaru = await providerBaca.getBlockNumber();
    const dariBlok = Math.max(0, blokTerbaru - 800);
    const [evBuat, evStatus, evTransfer, evDok] = await Promise.all([
      kontrakBaca.queryFilter(kontrakBaca.filters.BatchDibuat(idFilter), dariBlok, blokTerbaru),
      kontrakBaca.queryFilter(kontrakBaca.filters.StatusDiperbarui(idFilter), dariBlok, blokTerbaru),
      kontrakBaca.queryFilter(kontrakBaca.filters.KepemilikanDitransfer(idFilter), dariBlok, blokTerbaru),
      kontrakBaca.queryFilter(kontrakBaca.filters.DokumenDitautkan(idFilter), dariBlok, blokTerbaru)
    ]);

    const semua = [
      ...evBuat.map((e) => formatEventItem(e, 'BatchDibuat')),
      ...evStatus.map((e) => formatEventItem(e, 'StatusDiperbarui')),
      ...evTransfer.map((e) => formatEventItem(e, 'KepemilikanDitransfer')),
      ...evDok.map((e) => formatEventItem(e, 'DokumenDitautkan'))
    ];

    semua.sort((a, b) => (b.blok - a.blok) || (b.idx - a.idx));

    if (semua.length === 0) {
      elFeed.innerHTML = '<p class="muted">Belum ada aktivitas tercatat untuk pilihan ini.</p>';
      return;
    }

    elFeed.innerHTML = semua.map((item) => item.html).join('');
  } catch (e) {
    elFeed.innerHTML = `<p class="tx tx-gagal">Gagal memuat feed: ${escapeHtml(ambilPesanError(e))}</p>`;
    console.error(e);
  }
}

document.getElementById('btnFilterFeed').onclick = () => {
  muatFeed(document.getElementById('pilihFeedBatch').value);
};
document.getElementById('pilihFeedBatch').onchange = () => {
  muatFeed(document.getElementById('pilihFeedBatch').value);
};

// ===== Live Event Listener =====
const handlerBatch = () => {
  muatDashboard();
  muatFeed(document.getElementById('pilihFeedBatch').value);
};
const handlerStatus = () => {
  muatDashboard();
  muatFeed(document.getElementById('pilihFeedBatch').value);
};
const handlerTransfer = () => {
  muatDashboard();
  muatFeed(document.getElementById('pilihFeedBatch').value);
};
const handlerDokumen = () => {
  muatDokumen();
  muatFeed(document.getElementById('pilihFeedBatch').value);
};

let listenerAktif = false;
function pasangListener() {
  if (listenerAktif) return;
  kontrakBaca.on('BatchDibuat', handlerBatch);
  kontrakBaca.on('StatusDiperbarui', handlerStatus);
  kontrakBaca.on('KepemilikanDitransfer', handlerTransfer);
  kontrakBaca.on('DokumenDitautkan', handlerDokumen);
  listenerAktif = true;
  elStatusLive.innerText = 'Live event aktif — pembaruan otomatis berjalan.';
}

window.addEventListener('beforeunload', () => {
  if (listenerAktif) {
    kontrakBaca.off('BatchDibuat', handlerBatch);
    kontrakBaca.off('StatusDiperbarui', handlerStatus);
    kontrakBaca.off('KepemilikanDitransfer', handlerTransfer);
    kontrakBaca.off('DokumenDitautkan', handlerDokumen);
    listenerAktif = false;
  }
});

// ===== Inisialisasi Awal =====
(async () => {
  await muatDashboard();
  await muatDokumen();
  await muatFeed('');
  pasangListener();
})();