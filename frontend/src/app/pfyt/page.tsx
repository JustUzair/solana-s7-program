"use client";

import { useEffect, useState } from "react";
import { usePfytSimple } from "@/lib/usePfytSimple";
import { fetchAllNotesPublic } from "@/lib/pfytPublicHelpers"; // Import the new function
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PublicKey, BN } from "@solana/web3.js";
import toast from "react-hot-toast";

export default function PFYTPage() {
  const { fetchAllNotes, likeNote, dislikeNote, deleteNote, loading } =
    usePfytSimple();
  const { publicKey, connected } = useWallet();
  const { connection } = useConnection();

  const [notes, setNotes] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  console.log(`connected : ${connected}`);

  const loadNotes = async () => {
    try {
      setError(null);
      setIsLoading(true);
      console.log("Loading notes...");

      let fetchedNotes;
      if (connected) {
        // Use wallet-connected method
        fetchedNotes = await fetchAllNotes();
      } else {
        // Use public method directly
        fetchedNotes = await fetchAllNotesPublic(connection);
        console.log(fetchedNotes);
        console.log(fetchAllNotesPublic);
      }

      console.log("Loaded notes:", fetchedNotes);
      setNotes(fetchedNotes);
    } catch (e: any) {
      console.error("Failed to load notes:", e);
      setError("Failed to load notes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [connected]); // Reload when connection status changes

  // ... rest of your component remains the same
  const onLike = async (pk: PublicKey) => {
    if (!connected) {
      toast.error("Please connect your wallet to like notes");
      return;
    }

    try {
      await likeNote(pk);
      await loadNotes();
    } catch (e: any) {
      console.error("Like error:", e);
      toast.error(e.message ?? "Failed to like");
    }
  };

  const onDislike = async (pk: PublicKey) => {
    if (!connected) {
      toast.error("Please connect your wallet to dislike notes");
      return;
    }

    try {
      await dislikeNote(pk);
      await loadNotes();
    } catch (e: any) {
      console.error("Dislike error:", e);
      toast.error(e.message ?? "Failed to dislike");
    }
  };

  const onDelete = async (pk: PublicKey, title: string) => {
    if (!connected) {
      toast.error("Please connect your wallet to delete notes");
      return;
    }

    if (!confirm("Are you sure you want to delete this note?")) return;

    try {
      await deleteNote(pk, title);
      await loadNotes();
    } catch (e: any) {
      console.error("Delete error:", e);
      toast.error(e.message ?? "Failed to delete");
    }
  };

  return (
    <div className="min-h-screen">
      <div className="container mx-auto p-4">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">All Notes</h1>
          <Button onClick={loadNotes} variant="outline" disabled={isLoading}>
            {isLoading ? "Loading..." : "Refresh"}
          </Button>
        </div>

        {!connected && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-blue-800">
              🔒 Connect your wallet to create, like, dislike, or delete notes
            </p>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center min-h-[50vh]">
            <p className="text-gray-500">Loading notes…</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={loadNotes}>Try Again</Button>
          </div>
        ) : notes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No notes yet.{" "}
              {connected
                ? 'Click "New Note" to post the first one!'
                : "Connect wallet to create notes."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {notes.map(note => {
              const notePk = note.pubkey;
              const isOwner = publicKey && note.noteAuthor.equals(publicKey);
              const likes = note.likes.toNumber();
              const dislikes = note.dislikes.toNumber();

              return (
                <Card
                  key={notePk.toBase58()}
                  className={`relative p-0 transform transition-all hover:scale-105 hover:shadow-2xl
    ${
      ["bg-yellow-100", "bg-pink-100", "bg-green-100", "bg-blue-100"][
        Math.floor(Math.random() * 4)
      ]
    }
    ${
      ["rotate-[-1deg]", "rotate-[1deg]", "rotate-[-2deg]", "rotate-[2deg]"][
        Math.floor(Math.random() * 4)
      ]
    }
  `}
                >
                  <CardContent className="p-5 font-['Patrick_Hand'] text-lg leading-snug">
                    <h2 className="font-bold text-xl mb-2 break-words">
                      {note.title}
                    </h2>
                    <p className="whitespace-pre-wrap break-words mb-4">
                      {note.content}
                    </p>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="cursor-pointer"
                          onClick={() => onLike(notePk)}
                        >
                          👍 {likes}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="cursor-pointer"
                          onClick={() => onDislike(notePk)}
                        >
                          👎 {dislikes}
                        </Button>
                      </div>
                      {isOwner && connected && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="cursor-pointer"
                          onClick={() => onDelete(notePk, note.title)}
                        >
                          🗑️ Scrap it!!!
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
