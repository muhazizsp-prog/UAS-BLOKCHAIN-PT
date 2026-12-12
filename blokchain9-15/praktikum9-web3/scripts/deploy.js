import {network} from "hardhat";

async function main() {
    const {ethers} = await network.connect();

    const Kontrak = await ethers.getContractFactory("PharmaTrace");
    const kontrak = await Kontrak.deploy();
    await kontrak.waitForDeployment();
    await (await kontrak.tambahBatchObat("Paracetamol 500mg", 1000,25, "Pabrik Bandung", "2029-12-31 14:30")).wait();
    await (await kontrak.tambahBatchObat("Ibuprofen 200mg", 500,20, "Pabrik Jakarta", "2029-12-31 14:30")).wait();
    await (await kontrak.tambahBatchObat("Amoxicillin 250mg", 200,15, "Pabrik Surabaya", "2029-12-31 14:30")).wait();
    console.log("Alamat kontrak:", await kontrak.getAddress());
}

main().catch((e) => {
    console.error(e);
    process.exitCode = 1;
});