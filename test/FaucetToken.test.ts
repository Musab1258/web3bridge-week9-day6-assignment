import { expect }                                        from "chai";
import { ethers }                                         from "hardhat";
import { loadFixture, time }                              from "@nomicfoundation/hardhat-network-helpers";
import type { FaucetToken }                               from "../typechain-types";

// ─── Constants ────────────────────────────────────────────────────────────────
const COOLDOWN       = 24n * 3600n;               // 86 400 s
const MAX_SUPPLY     = ethers.parseEther("10000000");
const INITIAL_SUPPLY = ethers.parseEther("1000000");
const REQUEST_AMT    = ethers.parseEther("100");

// ─── Shared fixture ───────────────────────────────────────────────────────────
async function deployFixture() {
  const [owner, user1, user2, user3, user4, user5] = await ethers.getSigners();

  const Factory = await ethers.getContractFactory("FaucetToken");
  const token   = (await Factory.deploy()) as unknown as FaucetToken;
  await token.waitForDeployment();

  return { token, owner, user1, user2, user3, user4, user5 };
}

// ═════════════════════════════════════════════════════════════════════════════
describe("FaucetToken", function () {

  // ── 1. Deployment ──────────────────────────────────────────────────────────
  describe("Deployment", function () {

    it("name == 'FaucetToken'", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.name()).to.equal("FaucetToken");
    });

    it("symbol == 'FCT'", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.symbol()).to.equal("FCT");
    });

    it("decimals == 18", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.decimals()).to.equal(18n);
    });

    it("deployer is owner", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      expect(await token.owner()).to.equal(owner.address);
    });

    it("owner receives 1,000,000 FCT on deploy", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_SUPPLY);
    });

    it("totalSupply == INITIAL_SUPPLY after deploy", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
    });

    it("MAX_SUPPLY constant == 10,000,000 FCT", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.MAX_SUPPLY()).to.equal(MAX_SUPPLY);
    });

    it("REQUEST_AMOUNT constant == 100 FCT", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.REQUEST_AMOUNT()).to.equal(REQUEST_AMT);
    });

    it("COOLDOWN constant == 86400 s (24 h)", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.COOLDOWN()).to.equal(COOLDOWN);
    });

    it("remainingSupply == MAX_SUPPLY − INITIAL_SUPPLY on deploy", async function () {
      const { token } = await loadFixture(deployFixture);
      expect(await token.remainingSupply()).to.equal(MAX_SUPPLY - INITIAL_SUPPLY);
    });
  });

  // ── 2. requestToken() ──────────────────────────────────────────────────────
  describe("requestToken()", function () {

    it("new user receives exactly REQUEST_AMOUNT tokens", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      expect(await token.balanceOf(user1.address)).to.equal(REQUEST_AMT);
    });

    it("totalSupply increases by REQUEST_AMOUNT", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY + REQUEST_AMT);
    });

    it("emits TokensRequested(requester, amount, timestamp)", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      const nextTs = (await time.latest()) + 1;
      await expect(token.connect(user1).requestToken())
        .to.emit(token, "TokensRequested")
        .withArgs(user1.address, REQUEST_AMT, nextTs);
    });

    it("second call within 24 h reverts CooldownNotExpired", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await expect(token.connect(user1).requestToken())
        .to.be.revertedWithCustomError(token, "CooldownNotExpired");
    });

    it("call 1 s before cooldown ends still reverts CooldownNotExpired", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await time.increase(COOLDOWN - 2n);           // 1 s short
      await expect(token.connect(user1).requestToken())
        .to.be.revertedWithCustomError(token, "CooldownNotExpired");
    });

    it("call exactly after cooldown succeeds and doubles balance", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await time.increase(COOLDOWN);
      await token.connect(user1).requestToken();
      expect(await token.balanceOf(user1.address)).to.equal(REQUEST_AMT * 2n);
    });

    it("cooldowns are tracked independently per address", async function () {
      const { token, user1, user2 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await time.increase(COOLDOWN / 2n);           // 12 h later
      await token.connect(user2).requestToken();
      await time.increase(COOLDOWN / 2n);           // user1's 24 h is up, user2's is not

      await expect(token.connect(user1).requestToken()).to.not.be.reverted;
      await expect(token.connect(user2).requestToken())
        .to.be.revertedWithCustomError(token, "CooldownNotExpired");
    });

    it("3 distinct users can all request in the same session", async function () {
      const { token, user1, user2, user3 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await token.connect(user2).requestToken();
      await token.connect(user3).requestToken();
      expect(await token.balanceOf(user1.address)).to.equal(REQUEST_AMT);
      expect(await token.balanceOf(user2.address)).to.equal(REQUEST_AMT);
      expect(await token.balanceOf(user3.address)).to.equal(REQUEST_AMT);
    });

    it("reverts ExceedsMaxSupply when fewer than 100 FCT remain", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      // Leave only 50 FCT left — not enough for a full request
      const remaining = await token.remainingSupply();
      await token.connect(owner).mint(owner.address, remaining - ethers.parseEther("50"));
      await expect(token.connect(user1).requestToken())
        .to.be.revertedWithCustomError(token, "ExceedsMaxSupply");
    });
  });

  // ── 3. mint() ──────────────────────────────────────────────────────────────
  describe("mint()", function () {

    it("owner can mint tokens to any address", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("500");
      await token.connect(owner).mint(user1.address, amt);
      expect(await token.balanceOf(user1.address)).to.equal(amt);
    });

    it("emits TokensMinted(to, amount)", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("250");
      await expect(token.connect(owner).mint(user1.address, amt))
        .to.emit(token, "TokensMinted")
        .withArgs(user1.address, amt);
    });

    it("non-owner call reverts OwnableUnauthorizedAccount", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await expect(token.connect(user1).mint(user1.address, ethers.parseEther("1")))
        .to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("reverts ZeroAmount when amount == 0", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      await expect(token.connect(owner).mint(user1.address, 0n))
        .to.be.revertedWithCustomError(token, "ZeroAmount");
    });

    it("reverts ZeroAddress when to == address(0)", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      await expect(token.connect(owner).mint(ethers.ZeroAddress, ethers.parseEther("1")))
        .to.be.revertedWithCustomError(token, "ZeroAddress");
    });

    it("reverts ExceedsMaxSupply when amount > remaining supply", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      await expect(token.connect(owner).mint(user1.address, MAX_SUPPLY))
        .to.be.revertedWithCustomError(token, "ExceedsMaxSupply");
    });

    it("owner can mint exactly the remaining supply (reaches MAX_SUPPLY)", async function () {
      const { token, owner, user4 } = await loadFixture(deployFixture);
      const remaining = await token.remainingSupply();
      await token.connect(owner).mint(user4.address, remaining);
      expect(await token.totalSupply()).to.equal(MAX_SUPPLY);
      expect(await token.remainingSupply()).to.equal(0n);
    });

    it("even 1 wei mint reverts after MAX_SUPPLY is reached", async function () {
      const { token, owner, user4 } = await loadFixture(deployFixture);
      await token.connect(owner).mint(user4.address, await token.remainingSupply());
      await expect(token.connect(owner).mint(user4.address, 1n))
        .to.be.revertedWithCustomError(token, "ExceedsMaxSupply");
    });

    it("totalSupply increases correctly after mint", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("12345");
      await token.connect(owner).mint(user1.address, amt);
      expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY + amt);
    });
  });

  // ── 4. View helpers ────────────────────────────────────────────────────────
  describe("View helpers", function () {

    it("nextRequestTime == 0 for account that never requested", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      expect(await token.nextRequestTime(user1.address)).to.equal(0n);
    });

    it("nextRequestTime > 0 immediately after a request", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      expect(await token.nextRequestTime(user1.address)).to.be.gt(0n);
    });

    it("nextRequestTime returns 0 once cooldown has passed", async function () {
      const { token, user1 } = await loadFixture(deployFixture);
      await token.connect(user1).requestToken();
      await time.increase(COOLDOWN + 1n);
      expect(await token.nextRequestTime(user1.address)).to.equal(0n);
    });

    it("cooldownRemaining == 0 for account that never requested", async function () {
      const { token, user2 } = await loadFixture(deployFixture);
      expect(await token.cooldownRemaining(user2.address)).to.equal(0n);
    });

    it("cooldownRemaining ≈ COOLDOWN right after a request", async function () {
      const { token, user2 } = await loadFixture(deployFixture);
      await token.connect(user2).requestToken();
      const rem = await token.cooldownRemaining(user2.address);
      expect(rem).to.be.gte(COOLDOWN - 5n).and.lte(COOLDOWN);
    });

    it("cooldownRemaining decreases as time advances", async function () {
      const { token, user2 } = await loadFixture(deployFixture);
      await token.connect(user2).requestToken();
      await time.increase(3600n);                   // +1 h
      const rem = await token.cooldownRemaining(user2.address);
      // Should be ≈ 23 h remaining
      expect(rem).to.be.lte(COOLDOWN - 3600n + 5n);
      expect(rem).to.be.gte(COOLDOWN - 3600n - 5n);
    });

    it("cooldownRemaining == 0 after full 24 h cooldown", async function () {
      const { token, user2 } = await loadFixture(deployFixture);
      await token.connect(user2).requestToken();
      await time.increase(COOLDOWN + 1n);
      expect(await token.cooldownRemaining(user2.address)).to.equal(0n);
    });

    it("remainingSupply decreases correctly after a mint", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const before = await token.remainingSupply();
      const amt    = ethers.parseEther("5000");
      await token.connect(owner).mint(user1.address, amt);
      expect(await token.remainingSupply()).to.equal(before - amt);
    });

    it("remainingSupply == 0 when totalSupply == MAX_SUPPLY", async function () {
      const { token, owner } = await loadFixture(deployFixture);
      await token.connect(owner).mint(owner.address, await token.remainingSupply());
      expect(await token.remainingSupply()).to.equal(0n);
    });
  });

  // ── 5. ERC-20 standard behaviour ───────────────────────────────────────────
  describe("ERC-20 standard behaviour", function () {

    it("transfer moves tokens correctly", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("1000");
      await token.connect(owner).transfer(user1.address, amt);
      expect(await token.balanceOf(user1.address)).to.equal(amt);
    });

    it("transfer reverts ERC20InsufficientBalance", async function () {
      const { token, user3, user1 } = await loadFixture(deployFixture);
      await expect(token.connect(user3).transfer(user1.address, 1n))
        .to.be.revertedWithCustomError(token, "ERC20InsufficientBalance");
    });

    it("approve sets allowance correctly", async function () {
      const { token, owner, user1 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("500");
      await token.connect(owner).approve(user1.address, amt);
      expect(await token.allowance(owner.address, user1.address)).to.equal(amt);
    });

    it("transferFrom moves tokens and zeroes allowance", async function () {
      const { token, owner, user1, user2 } = await loadFixture(deployFixture);
      const amt = ethers.parseEther("200");
      await token.connect(owner).approve(user1.address, amt);
      const before = await token.balanceOf(user2.address);
      await token.connect(user1).transferFrom(owner.address, user2.address, amt);
      expect(await token.balanceOf(user2.address)).to.equal(before + amt);
      expect(await token.allowance(owner.address, user1.address)).to.equal(0n);
    });

    it("transferFrom reverts ERC20InsufficientAllowance", async function () {
      const { token, user3, owner } = await loadFixture(deployFixture);
      await expect(
        token.connect(user3).transferFrom(owner.address, user3.address, 1n)
      ).to.be.revertedWithCustomError(token, "ERC20InsufficientAllowance");
    });
  });
});
