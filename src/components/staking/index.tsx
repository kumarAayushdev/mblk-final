"use client";
import ConnectWalletButton from "./ConnectWallet";
import StakingForm from "./StakingForm";
import RewardsCalculator from "./RewardsCalculator";
import RewardsActions from "./RewardsActions";

// TODO: Replace with actual deployed addresses via env
const STAKING_ADDRESS = process.env.NEXT_PUBLIC_STAKING_ADDRESS as `0x${string}`;
const MBLK_ADDRESS = process.env.NEXT_PUBLIC_MBLK_ADDRESS as `0x${string}`;
const LP_ADDRESS = process.env.NEXT_PUBLIC_LP_ADDRESS as `0x${string}`;

export default function StakingWidget() {
  return (
    <div className="space-y-4">
      <ConnectWalletButton />
      <StakingForm contractAddress={STAKING_ADDRESS} mblkAddress={MBLK_ADDRESS} lpAddress={LP_ADDRESS} />
      <RewardsCalculator contractAddress={STAKING_ADDRESS} />
      <div className="flex gap-4">
        <RewardsActions contractAddress={STAKING_ADDRESS} pool={0} />
        <RewardsActions contractAddress={STAKING_ADDRESS} pool={1} />
      </div>
    </div>
  );
}


