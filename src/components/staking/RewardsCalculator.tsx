"use client";
import { useReadContract } from "wagmi";
import stakingAbi from "@/abi/MBLKStaking.json";

type Props = { contractAddress: `0x${string}` };

export default function RewardsCalculator({ contractAddress }: Props) {
  const { data: apr30 } = useReadContract({ address: contractAddress, abi: stakingAbi as any, functionName: "apr30DaysBps" });
  const { data: apr90 } = useReadContract({ address: contractAddress, abi: stakingAbi as any, functionName: "apr90DaysBps" });

  return (
    <div className="p-4 border rounded">
      <div className="mb-2">APR 30 Days: {(Number(apr30 || 0) / 100).toFixed(2)}%</div>
      <div>APR 90 Days: {(Number(apr90 || 0) / 100).toFixed(2)}%</div>
      <p className="text-sm text-gray-600 mt-2">Rewards accrue linearly: reward = principal * APR% * days/365.</p>
    </div>
  );
}


