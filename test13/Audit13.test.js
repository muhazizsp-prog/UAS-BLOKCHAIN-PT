import { expect } from "chai";
import { network } from "hardhat";

describe("Audit 13 - Keamanan PharmaTrace", function () {
  let ethers, kontrak, admin, bukanPemilik;

  beforeEach(async function () {
    ({ ethers } = await network.connect());
    [admin, bukanPemilik] = await ethers.getSigners();
    const Pabrik = await ethers.getContractFactory("PharmaTrace");
    kontrak = await Pabrik.deploy();
    await kontrak.waitForDeployment();

    // Setup: admin mendaftarkan Batch #1
    await kontrak.connect(admin).tambahBatchObat(
      "Paracetamol 500mg", 1000, 25, "Pabrik Bandung", "2030-12-31 23:59"
    );
  });

  it("bukan-admin DITOLAK tambahBatchObat (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).tambahBatchObat(
        "Obat Palsu", 100, 25, "Gudang Gelap", "2030-12-31 23:59"
      )
    ).to.be.revertedWith("Akses ditolak: Hanya admin/produsen yang diizinkan!");
  });

  it("bukan-pemilik DITOLAK updateLogistik (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).updateLogistik(1, "Gudang Gelap", 1)
    ).to.be.revertedWith("Anda bukan pemilik batch ini!");
  });

  it("bukan-pemilik DITOLAK transferKepemilikan (revert)", async function () {
    await expect(
      kontrak.connect(bukanPemilik).transferKepemilikan(1, bukanPemilik.address, "Apotek Palsu")
    ).to.be.revertedWith("Anda bukan pemilik batch ini!");
  });

  it("pemilik BOLEH updateLogistik ke DalamPengiriman (1)", async function () {
    await kontrak.connect(admin).updateLogistik(1, "Gudang Surabaya", 1);
    const detail = await kontrak.getDetailBatch(1);
    expect(detail.status).to.equal("DalamPengiriman");
  });

  it("pemilik BOLEH transferKepemilikan ke akun baru", async function () {
    await kontrak.connect(admin).transferKepemilikan(1, bukanPemilik.address, "Apotek Sehat");
    const detail = await kontrak.getDetailBatch(1);
    expect(detail.namaPemilik).to.equal("Apotek Sehat");
  });

  it("PERBAIKAN: status Dibuang (5) DITOLAK jika diubah lagi (revert)", async function () {
    await kontrak.connect(admin).updateLogistik(1, "Gudang Rusak", 5);
    await expect(
      kontrak.connect(admin).updateLogistik(1, "Pabrik Bandung", 0)
    ).to.be.revertedWith("Batch yang sudah dibuang tidak dapat diubah lagi!");
  });
});
