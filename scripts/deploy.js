const { ethers } = require("hardhat");

async function main() {
  const mblkTokenAddress = process.env.MBLK_TOKEN_ADDRESS;
  const lpTokenAddress = process.env.LP_TOKEN_ADDRESS;
  if (!mblkTokenAddress || !lpTokenAddress) {
    throw new Error("Please set MBLK_TOKEN_ADDRESS and LP_TOKEN_ADDRESS in .env");
  }

  const apr30Bps = process.env.APR_30_BPS ? parseInt(process.env.APR_30_BPS) : 1000; // 10%
  const apr90Bps = process.env.APR_90_BPS ? parseInt(process.env.APR_90_BPS) : 2000; // 20%

  const Staking = await ethers.getContractFactory("MBLKStaking");
  const staking = await Staking.deploy(mblkTokenAddress, lpTokenAddress, apr30Bps, apr90Bps);
  await staking.waitForDeployment();
  console.log("MBLKStaking deployed to:", await staking.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});


