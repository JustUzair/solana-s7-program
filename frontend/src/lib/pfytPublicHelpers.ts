// @ts-nocheck
import { Connection, PublicKey } from "@solana/web3.js";
import { AnchorProvider, Program, Idl } from "@coral-xyz/anchor";
import idl from "@/constants/idl.json";
import { PROGRAM_ID } from "../constants";
import { NoteAccount } from "./pfytHelpers";

export async function fetchAllNotesPublic(
  connection: Connection
): Promise<(NoteAccount & { pubkey: PublicKey })[]> {
  try {
    console.log("Fetching all notes publicly from:", PROGRAM_ID.toString());

    // Get all accounts owned by the program
    const accounts = await connection.getProgramAccounts(PROGRAM_ID, {
      commitment: "confirmed",
    });

    console.log("Total accounts found:", accounts.length);

    const parsedNotes: (NoteAccount & { pubkey: PublicKey })[] = [];

    // Create a minimal provider and program instance for decoding
    const provider = new AnchorProvider(connection, {} as any, {
      commitment: "confirmed",
    });
    const program = new Program(idl as Idl, provider);

    for (const account of accounts) {
      try {
        // Try to decode as Note account
        const noteAccount = await program.account.Note.fetch(account.pubkey);
        parsedNotes.push({
          pubkey: account.pubkey,
          ...noteAccount,
        });
      } catch (parseError) {
        // Not a note account, skip
        console.log("Skipping non-note account:", account.pubkey.toString());
        continue;
      }
    }

    console.log("Successfully parsed notes:", parsedNotes.length);
    return parsedNotes;
  } catch (error) {
    console.error("Error fetching notes publicly:", error);
    return [];
  }
}
