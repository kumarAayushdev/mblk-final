"use client";
import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import stakingAbi from "@/abi/MBLKStaking.json";
import { parseEther } from "viem";
import ApproveToken from "./ApproveToken";

type Props = {
  contractAddress: `0x${string}`;
  mblkAddress: `0x${string}`;
  lpAddress: `0x${string}`;
};

export default function StakingForm({ contractAddress, mblkAddress, lpAddress }: Props) {
  const { isConnected } = useAccount();
  const [pool, setPool] = useState<number>(0); // 0 single, 1 LP
  const [lock, setLock] = useState<number>(0); // 0 30d, 1 90d
  const [amount, setAmount] = useState<string>("0");

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({ hash });

  function onStake() {
    if (!amount || Number(amount) <= 0) return;
    writeContract({
      address: contractAddress,
      abi: stakingAbi as any,
      functionName: "stake",
      args: [parseEther(amount), pool, lock],
    });
  }

  return (
    <div className="p-4 border rounded space-y-3">
      <div className="flex gap-2">
        <button className={`px-3 py-1 rounded ${pool===0?"bg-blue-600 text-white":"bg-gray-200"}`} onClick={() => setPool(0)}>Single</button>
        <button className={`px-3 py-1 rounded ${pool===1?"bg-blue-600 text-white":"bg-gray-200"}`} onClick={() => setPool(1)}>LP</button>
      </div>
      <div className="flex gap-2">
        <button className={`px-3 py-1 rounded ${lock===0?"bg-blue-600 text-white":"bg-gray-200"}`} onClick={() => setLock(0)}>30 Days</button>
        <button className={`px-3 py-1 rounded ${lock===1?"bg-blue-600 text-white":"bg-gray-200"}`} onClick={() => setLock(1)}>90 Days</button>
      </div>
      <input value={amount} onChange={(e)=>setAmount(e.target.value)} placeholder="Amount" className="border px-3 py-2 rounded w-full" />
      <ApproveToken tokenAddress={pool===0?mblkAddress:lpAddress} spenderAddress={contractAddress} minAmount={amount || "0"} />
      <button disabled={!isConnected || isPending || isConfirming} onClick={onStake} className="px-4 py-2 bg-purple-600 text-white rounded w-full">
        {isPending || isConfirming ? "Staking..." : "Stake"}
      </button>
    </div>
  );
}


