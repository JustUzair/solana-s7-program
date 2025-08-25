// @ts-nocheck
"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useState } from "react";
import toast from "react-hot-toast";
import * as pfytHelpers from "./pfytHelpers";

export function usePfytSimple() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [loading, setLoading] = useState(false);

  const fetchAllNotes = async () => {
    if (!wallet.connected) {
      toast.error("Wallet not connected");
      return [];
    }

    setLoading(true);
    try {
      const notes = await pfytHelpers.fetchAllNotes(connection, wallet);
      return notes;
    } catch (error: any) {
      console.error("Failed to fetch notes:", error);
      toast.error(`Failed to fetch notes: ${error.message}`);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createNote = async (title: string, content: string) => {
    if (!wallet.connected) {
      toast.error("Wallet not connected");
      return null;
    }

    setLoading(true);
    try {
      const tx = await pfytHelpers.createNote(
        connection,
        wallet,
        title,
        content
      );
      toast.success(`Note Created: ${tx?.slice(0, 8)}...`);
      return tx;
    } catch (error: any) {
      console.error("Failed to create note:", error);
      toast.error(`Error: ${error.message || "Failed to create note"}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const likeNote = async (notePk: PublicKey) => {
    if (!wallet.connected) {
      toast.error("Wallet not connected");
      return null;
    }

    setLoading(true);
    try {
      const tx = await pfytHelpers.likeNote(connection, wallet, notePk);
      toast.success("Liked note!");
      return tx;
    } catch (error: any) {
      console.error("Failed to like note:", error);
      toast.error(`Error: ${error.message || "Failed to like note"}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const dislikeNote = async (notePk: PublicKey) => {
    if (!wallet.connected) {
      toast.error("Wallet not connected");
      return null;
    }

    setLoading(true);
    try {
      const tx = await pfytHelpers.dislikeNote(connection, wallet, notePk);
      toast.success("Disliked note!");
      return tx;
    } catch (error: any) {
      console.error("Failed to dislike note:", error);
      toast.error(`Error: ${error.message || "Failed to dislike note"}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (notePk: PublicKey, title: string) => {
    if (!wallet.connected) {
      toast.error("Wallet not connected");
      return null;
    }

    setLoading(true);
    try {
      const tx = await pfytHelpers.deleteNote(
        connection,
        wallet,
        notePk,
        title
      );
      toast.success("Note deleted!");
      return tx;
    } catch (error: any) {
      console.error("Failed to delete note:", error);
      toast.error(`Error: ${error.message || "Failed to delete note"}`);
      throw error;
    } finally {
      setLoading(false);
    }
  };
  const fetchAllNotesPublic = async () => {
    setLoading(true);
    try {
      const notes = await pfytHelpers.fetchAllNotesPublic(connection);
      return notes;
    } catch (error: any) {
      console.error("Failed to fetch notes:", error);
      toast.error(`Failed to fetch notes: ${error.message}`);
      return [];
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchAllNotes,
    fetchAllNotesPublic,
    createNote,
    likeNote,
    dislikeNote,
    deleteNote,
  };
}
