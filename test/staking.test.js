const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MBLKStaking", function () {
  async function deployFixture() {
    const [deployer, user] = await ethers.getSigners();
    const initialSupply = ethers.parseEther("1000000");

    const Token = await ethers.getContractFactory("TestToken");
    const mblk = await Token.deploy("MBLK", "MBLK", initialSupply);
    await mblk.waitForDeployment();

    const lp = await Token.deploy("LP", "LP", initialSupply);
    await lp.waitForDeployment();

    const Staking = await ethers.getContractFactory("MBLKStaking");
    const staking = await Staking.deploy(await mblk.getAddress(), await lp.getAddress(), 1000, 2000); // 10% and 20%
    await staking.waitForDeployment();

    // fund staking contract with reward tokens
    await mblk.transfer(await staking.getAddress(), ethers.parseEther("100000"));

    return { deployer, user, mblk, lp, staking };
  }

  it("should allow staking and accrue rewards", async function () {
    const { user, mblk, staking } = await deployFixture();
    const stakeAmount = ethers.parseEther("100");

    await mblk.transfer(user.address, stakeAmount);
    await mblk.connect(user).approve(await staking.getAddress(), stakeAmount);
    await staking.connect(user).stake(stakeAmount, 0, 0); // Single, 30 days

    // fast-forward time by 30 days
    await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine");

    const pending = await staking.pendingRewards(user.address, 0);
    expect(pending).to.be.gt(0);

    await expect(staking.connect(user).claimRewards(0)).to.emit(staking, "RewardClaimed");
  });

  it("should not allow withdraw before lock end, but emergencyWithdraw works", async function () {
    const { user, mblk, staking } = await deployFixture();
    const stakeAmount = ethers.parseEther("10");
    await mblk.transfer(user.address, stakeAmount);
    await mblk.connect(user).approve(await staking.getAddress(), stakeAmount);
    await staking.connect(user).stake(stakeAmount, 0, 1); // Single, 90 days

    await expect(staking.connect(user).withdraw(0)).to.be.revertedWith("Locked");
    await expect(staking.connect(user).emergencyWithdraw(0)).to.emit(staking, "Withdrawn");
  });

  it("should allow LP staking and withdraw after lock end", async function () {
    const { user, lp, staking } = await deployFixture();
    const stakeAmount = ethers.parseEther("50");
    await lp.transfer(user.address, stakeAmount);
    await lp.connect(user).approve(await staking.getAddress(), stakeAmount);
    await staking.connect(user).stake(stakeAmount, 1, 0); // LP, 30 days

    await ethers.provider.send("evm_increaseTime", [30 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine");

    await expect(staking.connect(user).withdraw(1)).to.emit(staking, "Withdrawn");
  });
});


