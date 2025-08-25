"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { Button } from "@/components/ui/button";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
// import { usePfyt } from "@/lib/pfytClient";
import toast from "react-hot-toast";
import { usePfytSimple } from "@/lib/usePfytSimple";

export function Navbar() {
  const { publicKey } = useWallet();
  const { createNote, loading } = usePfytSimple();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [open, setOpen] = useState(false);

  const handleSubmit = async () => {
    if (!publicKey) {
      toast.error("Please connect your wallet first");
      return;
    }

    if (!title.trim() || !content.trim()) {
      toast.error("Please fill in both title and content");
      return;
    }

    try {
      await createNote(title.trim(), content.trim());
      setTitle("");
      setContent("");
      setOpen(false);
      //   toast.success("Note created successfully!");
    } catch (error: any) {
      console.error("Failed to create note:", error);
      toast.error(error.message || "Failed to create note");
    }
  };

  return (
    <nav className="w-full bg-yellow-200 p-4 shadow flex justify-between items-center">
      <h1 className="text-2xl font-bold">📝 Penny For Your Thoughts</h1>

      <div className="flex items-center gap-4">
        {/* Modal Trigger */}
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="default" disabled={!publicKey || loading}>
              {loading ? "⏳" : "➕"} New Note
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a Note</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="border rounded p-2"
                disabled={loading}
              />
              <textarea
                placeholder="Your thought..."
                value={content}
                onChange={e => setContent(e.target.value)}
                className="border rounded p-2"
                disabled={loading}
                rows={4}
              />
              <Button
                onClick={handleSubmit}
                disabled={loading || !title.trim() || !content.trim()}
              >
                {loading ? "Creating..." : "Post Note for 0.001 SOL"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Wallet Button */}
        <WalletMultiButton />
      </div>
    </nav>
  );
}
