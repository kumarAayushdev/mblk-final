"use client";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import stakingAbi from "@/abi/MBLKStaking.json";
import { formatEther } from "viem";

type Props = { contractAddress: `0x${string}`; pool: 0 | 1 };

export default function RewardsActions({ contractAddress, pool }: Props) {
  const { address } = useAccount();
  const { data: pending } = useReadContract({
    address: contractAddress,
    abi: stakingAbi as any,
    functionName: "pendingRewards",
    args: [address as `0x${string}` | undefined, pool],
    query: { enabled: !!address },
  });

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  return (
    <div className="flex items-center gap-3">
      <span>Pending: {pending ? formatEther(pending as bigint) : "0"}</span>
      <button onClick={() => writeContract({ address: contractAddress, abi: stakingAbi as any, functionName: "claimRewards", args: [pool] })} className="px-3 py-1 bg-emerald-600 text-white rounded" disabled={isPending || isConfirming}>Claim</button>
      <button onClick={() => writeContract({ address: contractAddress, abi: stakingAbi as any, functionName: "withdraw", args: [pool] })} className="px-3 py-1 bg-rose-600 text-white rounded" disabled={isPending || isConfirming}>Withdraw</button>
    </div>
  );
}


