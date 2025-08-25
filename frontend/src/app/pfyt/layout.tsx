"use client";
import { useState, useEffect } from "react";
import { usePfyt } from "@/lib/pfytClient";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import toast from "react-hot-toast";
import { Navbar } from "@/components/Navbar";
// import { createNote } from "@/lib/pfytClient";

export default function PFYTLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return !isLoaded ? (
    <>Loading...</>
  ) : (
    <>
      <Navbar />
      {children}
    </>
  );
}
