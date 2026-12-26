const hre = require("hardhat");

async function main() {
  const [owner, student, other] = await hre.ethers.getSigners();
  const ipfsUri = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/skill-badge.json";

  console.log("=== 1. VoucherToken (ERC-20) Demo ===");
  const Voucher = await hre.ethers.getContractFactory("VoucherToken");
  const voucher = await Voucher.deploy(owner.address);
  await voucher.waitForDeployment();
  console.log("Deployed VoucherToken at:", await voucher.getAddress());

  const amount = hre.ethers.parseUnits("250", 18);
  await (await voucher.mint(student.address, amount)).wait();
  console.log("Owner minted 250 VCHR to student | balanceOf(student) =", hre.ethers.formatUnits(await voucher.balanceOf(student.address), 18), "VCHR");

  try {
    await voucher.connect(other).mint(other.address, amount);
  } catch (e) {
    console.log("Intentional FAIL (non-owner mint) ->", e.shortMessage || e.message);
  }

  console.log("\n=== 2. SkillBadge (Non-transferable ERC-721) Demo ===");
  const Badge = await hre.ethers.getContractFactory("SkillBadge");
  const badge = await Badge.deploy(owner.address);
  await badge.waitForDeployment();
  console.log("Deployed SkillBadge at:", await badge.getAddress());

  await (await badge.awardBadge(student.address, ipfsUri)).wait();
  console.log("Minted SkillBadge #0 to student");
  console.log("balanceOf(student) =", (await badge.balanceOf(student.address)).toString());
  console.log("ownerOf(0) =", await badge.ownerOf(0));
  console.log("tokenURI(0) =", await badge.tokenURI(0));

  try {
    await badge.connect(student).transferFrom(student.address, other.address, 0);
  } catch (e) {
    console.log("Intentional FAIL (badge transfer) ->", e.shortMessage || e.message);
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
