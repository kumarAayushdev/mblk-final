"use client";
import { useAccount, useConnect, useDisconnect } from "wagmi";

export default function ConnectWalletButton() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected) {
    return (
      <button onClick={() => disconnect()} className="px-4 py-2 bg-blue-600 text-white rounded">
        Disconnect {address?.slice(0, 6)}...{address?.slice(-4)}
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      {connectors.map((c) => (
        <button key={c.uid} disabled={!c.ready || isPending} onClick={() => connect({ connector: c })} className="px-4 py-2 bg-green-600 text-white rounded">
          Connect {c.name}
        </button>
      ))}
    </div>
  );
}


