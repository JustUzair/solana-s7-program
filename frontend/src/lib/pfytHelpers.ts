import { AnchorProvider, Program, Idl, BN, web3 } from "@coral-xyz/anchor";
import { PublicKey, Connection } from "@solana/web3.js";
import { Wallet } from "@solana/wallet-adapter-react";
import idl from "@/constants/idl.json";
import { PROGRAM_ID, TREASURY_ID } from "../constants";

// Type definitions
export interface NoteAccount {
  noteAuthor: PublicKey;
  title: string;
  content: string;
  likes: BN;
  dislikes: BN;
  bump: number;
}

export interface ReactionAccount {
  reactionAuthor: PublicKey;
  parentNote: PublicKey;
  reaction: { like?: {}; dislike?: {} };
  bump: number;
}

// Helper functions
export function getProvider(connection: Connection, wallet: any) {
  if (!wallet.publicKey || !wallet.signTransaction) {
    return null;
  }
  return new AnchorProvider(connection, wallet as any, {
    commitment: "confirmed",
  });
}

export function getProgram(connection: Connection, wallet: Wallet) {
  const provider = getProvider(connection, wallet);
  if (!provider) return null;
  return new Program(idl as Idl, provider);
}

export function deriveNotePda(title: string, author: PublicKey): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from(""),
      Buffer.from(title),
      Buffer.from("NOTE_SEED"),
      author.toBuffer(),
    ],
    PROGRAM_ID
  );
  return pda;
}

export function deriveReactionPda(
  author: PublicKey,
  notePk: PublicKey
): PublicKey {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from(""),
      Buffer.from("NOTE_REACTION_SEED"),
      author.toBuffer(),
      notePk.toBuffer(),
    ],
    PROGRAM_ID
  );
  return pda;
}

// Core functions
export async function fetchAllNotes(
  connection: Connection,
  wallet: Wallet
): Promise<(NoteAccount & { pubkey: PublicKey })[]> {
  const program = getProgram(connection, wallet);
  if (!program) {
    console.error("Program not available");
    return [];
  }

  try {
    console.log("Fetching all notes...");
    // @ts-ignore
    const notes = await program.account.note.all();
    console.log("Fetched notes:", notes.length);

    // @ts-ignore
    return notes.map(n => ({
      pubkey: n.publicKey,
      ...n.account,
    }));
  } catch (error: any) {
    console.error("Error fetching notes:", error);

    // Fallback: try to fetch accounts manually
    try {
      const accounts = await connection.getProgramAccounts(PROGRAM_ID);
      console.log("Total accounts found:", accounts.length);

      const parsedNotes: (NoteAccount & { pubkey: PublicKey })[] = [];

      for (const account of accounts) {
        try {
          // @ts-ignore
          const noteAccount = await program.account.Note.fetch(account.pubkey);
          parsedNotes.push({
            pubkey: account.pubkey,
            ...noteAccount,
          });
        } catch (parseError) {
          // Not a note account, skip
        }
      }

      console.log("Parsed notes:", parsedNotes.length);
      return parsedNotes;
    } catch (fallbackError) {
      console.error("Fallback method also failed:", fallbackError);
      return [];
    }
  }
}

// Add to pfytHelpers.ts
export async function fetchAllNotesPublic(
  connection: Connection
): Promise<(NoteAccount & { pubkey: PublicKey })[]> {
  try {
    console.log("Fetching all notes publicly...");

    // Get all accounts owned by the program
    const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
      commitment: "confirmed",
    });

    console.log("Total accounts found:", accounts.length);

    const parsedNotes: (NoteAccount & { pubkey: PublicKey })[] = [];

    // Create a minimal program instance for decoding
    const provider = new AnchorProvider(connection, {} as any, {
      commitment: "confirmed",
    });
    const program = new Program(idl as Idl, provider);

    for (const account of accounts) {
      try {
        // Try to decode as Note account
        // @ts-ignore
        const noteAccount = await program.account.Note.fetch(account.pubkey);
        parsedNotes.push({
          pubkey: account.pubkey,
          ...noteAccount,
        });
      } catch (parseError) {
        // Not a note account, skip
        continue;
      }
    }

    console.log("Parsed notes:", parsedNotes.length);
    return parsedNotes;
  } catch (error) {
    console.error("Error fetching notes publicly:", error);
    return [];
  }
}
export async function createNote(
  connection: Connection,
  wallet: any,
  title: string,
  content: string
): Promise<string | null> {
  const program = getProgram(connection, wallet);
  if (!program || !wallet.publicKey) {
    throw new Error("Wallet not ready");
  }

  const notePda = deriveNotePda(title, wallet.publicKey);

  try {
    console.log("Creating note with:", { title, content });

    const tx = await program.methods
      .initialize(title, content)
      .accounts({
        note: notePda,
        noteAuthority: wallet.publicKey,
        treasury: TREASURY_ID,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc({
        preflightCommitment: "finalized",
        commitment: "confirmed",
      });

    console.log("Note created successfully:", tx);
    return tx;
  } catch (error: any) {
    console.error("Error creating note:", error);
    throw error;
  }
}

export async function likeNote(
  connection: Connection,
  wallet: any,
  notePk: PublicKey
): Promise<string | null> {
  const program = getProgram(connection, wallet);
  if (!program || !wallet.publicKey) {
    throw new Error("Wallet not ready");
  }

  const reactionPda = deriveReactionPda(wallet.publicKey, notePk);

  try {
    const tx = await program.methods
      .likeNote()
      .accounts({
        reactionAuthor: wallet.publicKey,
        note: notePk,
        noteReaction: reactionPda,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc({
        preflightCommitment: "finalized",
        commitment: "confirmed",
      });

    return tx;
  } catch (error: any) {
    console.error("Error liking note:", error);
    throw error;
  }
}

export async function dislikeNote(
  connection: Connection,
  wallet: any,
  notePk: PublicKey
): Promise<string | null> {
  const program = getProgram(connection, wallet);
  if (!program || !wallet.publicKey) {
    throw new Error("Wallet not ready");
  }

  const reactionPda = deriveReactionPda(wallet.publicKey, notePk);

  try {
    const tx = await program.methods
      .dislikeNote()
      .accounts({
        reactionAuthor: wallet.publicKey,
        note: notePk,
        noteReaction: reactionPda,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc({
        preflightCommitment: "finalized",
        commitment: "confirmed",
      });

    return tx;
  } catch (error: any) {
    console.error("Error disliking note:", error);
    throw error;
  }
}

export async function deleteNote(
  connection: Connection,
  wallet: any,
  notePk: PublicKey,
  title: string
): Promise<string | null> {
  const program = getProgram(connection, wallet);
  if (!program || !wallet.publicKey) {
    throw new Error("Wallet not ready");
  }

  try {
    const tx = await program.methods
      .removeNote(title)
      .accounts({
        noteAuthority: wallet.publicKey,
        note: notePk,
        systemProgram: web3.SystemProgram.programId,
      })
      .rpc({
        preflightCommitment: "finalized",
        commitment: "confirmed",
      });

    return tx;
  } catch (error: any) {
    console.error("Error deleting note:", error);
    throw error;
  }
}
