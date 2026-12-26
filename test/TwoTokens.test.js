const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Assignment 2.4 – Deploy Two Tokens", function () {
  const SAMPLE_IPFS_URI = "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/skill-badge.json";

  describe("VoucherToken (ERC-20)", function () {
    async function deployVoucher() {
      const [owner, student, outsider] = await ethers.getSigners();
      const Factory = await ethers.getContractFactory("VoucherToken");
      const token = await Factory.deploy(owner.address);
      await token.waitForDeployment();
      return { token, owner, student, outsider };
    }

    it("allows owner to mint vouchers and updates balance", async function () {
      const { token, student } = await deployVoucher();
      const amount = ethers.parseUnits("250", 18);

      await expect(token.mint(student.address, amount))
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, student.address, amount);

      expect(await token.balanceOf(student.address)).to.equal(amount);
    });

    it("reverts when a non-owner tries to mint", async function () {
      const { token, outsider } = await deployVoucher();
      const amount = ethers.parseUnits("100", 18);

      await expect(token.connect(outsider).mint(outsider.address, amount))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount")
        .withArgs(outsider.address);
    });
  });

  describe("SkillBadge (Non-transferable ERC-721)", function () {
    async function deployBadge() {
      const [owner, student, other] = await ethers.getSigners();
      const Factory = await ethers.getContractFactory("SkillBadge");
      const badge = await Factory.deploy(owner.address);
      await badge.waitForDeployment();
      return { badge, owner, student, other };
    }

    it("awards a badge with IPFS tokenURI and updates balance/owner", async function () {
      const { badge, student } = await deployBadge();

      await expect(badge.awardBadge(student.address, SAMPLE_IPFS_URI))
        .to.emit(badge, "BadgeAwarded")
        .withArgs(student.address, 0n, SAMPLE_IPFS_URI);

      expect(await badge.balanceOf(student.address)).to.equal(1n);
      expect(await badge.ownerOf(0)).to.equal(student.address);
      expect(await badge.tokenURI(0)).to.equal(SAMPLE_IPFS_URI);
    });

    it("reverts when a holder attempts to transfer the badge (soulbound)", async function () {
      const { badge, student, other } = await deployBadge();
      await badge.awardBadge(student.address, SAMPLE_IPFS_URI);

      await expect(
        badge.connect(student).transferFrom(student.address, other.address, 0)
      ).to.be.revertedWithCustomError(badge, "NonTransferable");
    });

    it("reverts when a non-owner tries to award a badge", async function () {
      const { badge, other } = await deployBadge();

      await expect(badge.connect(other).awardBadge(other.address, SAMPLE_IPFS_URI))
        .to.be.revertedWithCustomError(badge, "OwnableUnauthorizedAccount")
        .withArgs(other.address);
    });
  });
});
