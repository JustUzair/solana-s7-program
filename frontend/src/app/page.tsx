"use client";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
export default function LandingPage() {
  const { connected } = useWallet();
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return !isLoaded ? (
    <></>
  ) : (
    <div className="flex items-center justify-center min-h-screen">
      <div
        className="relative p-10 rounded-xl shadow-xl text-center max-w-md"
        style={{
          backgroundColor: "#fff9c4",
          transform: "rotate(-2deg)",
        }}
      >
        {/* Pin effect */}
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-red-500 rounded-full shadow-md"></div>

        {/* Logo / App Name */}
        <h1 className="text-3xl font-extrabold mb-3 text-gray-800 font-handwritten">
          Penny For Your Thoughts?
        </h1>
        <p className="text-gray-700 mb-6 text-md font-medium">
          Drop your thoughts like sticky notes for SOL Penny on the blockchain.
        </p>

        {/* Wallet Button */}
        <div className="mb-6 flex justify-center">
          <WalletMultiButton />
        </div>

        {/* Enter App button */}
        <button
          disabled={!connected}
          onClick={() => router.push("/pfyt")}
          className={`px-5 py-3 rounded-md font-semibold w-full shadow-lg transform transition ${
            connected
              ? "bg-[#ffb703] text-black hover:scale-105 hover:bg-[#f48c06] cursor-pointer"
              : "bg-gray-400 text-gray-200 cursor-not-allowed"
          }`}
        >
          {connected
            ? "Stick Your First Note 📌"
            : "Connect Wallet to Continue"}
        </button>
      </div>
    </div>
  );
}
