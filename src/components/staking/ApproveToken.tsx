"use client";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import erc20Abi from "@/abi/ERC20.json";
import stakingAbi from "@/abi/MBLKStaking.json";
import { parseEther } from "viem";

type Props = {
  tokenAddress: `0x${string}`;
  spenderAddress: `0x${string}`;
  minAmount: string;
};

export default function ApproveToken({ tokenAddress, spenderAddress, minAmount }: Props) {
  const { address } = useAccount();
  const { data: allowance } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi as any,
    functionName: "allowance",
    args: [address as `0x${string}` | undefined, spenderAddress],
    query: { enabled: !!address },
  });

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  const needsApproval = !allowance || (allowance as bigint) < parseEther(minAmount || "0");

  if (!needsApproval) return null;

  return (
    <button
      className="px-4 py-2 bg-orange-600 text-white rounded w-full"
      disabled={isPending || isConfirming}
      onClick={() => writeContract({ address: tokenAddress, abi: erc20Abi as any, functionName: "approve", args: [spenderAddress, parseEther("1000000000")] })}
    >
      {isPending || isConfirming ? "Approving..." : "Approve Token"}
    </button>
  );
}


