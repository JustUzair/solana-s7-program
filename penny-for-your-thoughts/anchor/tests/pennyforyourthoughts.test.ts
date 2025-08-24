import { publicKey } from './../../node_modules/@solana/web3.js/src/layout'
import * as anchor from '@coral-xyz/anchor'
import { Program } from '@coral-xyz/anchor'
import { Pennyforyourthoughts } from './../target/types/pennyforyourthoughts'
import { LAMPORTS_PER_SOL, Connection, PublicKey } from '@solana/web3.js'
import assert from 'assert'
import BN from 'bn.js'
import crypto from 'crypto'

const TITLE_LENGTH = 32
const CONTENT_LENGTH = 500

const NOTE_SEED = 'NOTE_SEED'
const NOTE_REACTION_SEED = 'NOTE_REACTION_SEED'

const TREASURY_WALLET_ADDRESS = 'D7ArL2MbrGEFTgjNyLBxSPN77kvreFmpVurHypZtPsp8'
const TREASURY_WALLET_SECRET: Uint8Array = Uint8Array.from([
  67, 202, 41, 241, 86, 179, 56, 82, 233, 114, 229, 171, 208, 178, 92, 203, 235, 255, 196, 23, 36, 244, 10, 91, 98, 196,
  213, 97, 130, 157, 101, 170, 179, 224, 221, 174, 176, 254, 208, 74, 220, 91, 71, 175, 162, 103, 213, 226, 201, 29, 38,
  239, 99, 69, 56, 154, 236, 63, 189, 7, 145, 129, 37, 21,
])

describe('penny-for-your-thoughts', () => {
  const provider = anchor.AnchorProvider.env()
  anchor.setProvider(provider)

  const program = anchor.workspace.Pennyforyourthoughts as Program<Pennyforyourthoughts>

  const treasury_wallet = anchor.web3.Keypair.fromSecretKey(TREASURY_WALLET_SECRET)
  console.log(`Good Treasury Wallet : ${treasury_wallet.publicKey}`)
  const bad_treasury = anchor.web3.Keypair.generate()
  console.log(`Bad Treasury Wallet : ${bad_treasury.publicKey}`)

  const bob = anchor.web3.Keypair.generate()
  const alice = anchor.web3.Keypair.generate()

  console.log(`Bob Wallet : ${bob.publicKey}`)
  console.log(`Alice Wallet : ${alice.publicKey}`)

  const title_bob1 = 'Hello from Bob'
  const content_bob1 = 'PennyForYourThoughts Guys?'

  const title_bob2 = 'Hello from Bob again?'
  const content_bob2 = 'PennyForYourThoughts again?'

  airdrop(anchor.getProvider().connection, bob.publicKey)
  airdrop(anchor.getProvider().connection, alice.publicKey)

  describe('create_note', function () {
    it('HAPPY_CASE :: should create note if inputs are valid', async () => {
      await airdrop(provider.connection, bob.publicKey)
      const [note_pkey, note_bump] = getNoteAddress(title_bob1, bob.publicKey, program.programId)

      const tx = await program.methods
        .initialize(title_bob1, content_bob1)
        .accounts({
          noteAuthority: bob.publicKey,
          note: note_pkey,
          treasury: treasury_wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([bob])
        .rpc({ commitment: 'confirmed' })

      console.log(`create_note HAPPY_CASE Tx Signature:  ${tx}`)

      await checkNote(program, note_pkey, bob.publicKey, title_bob1, content_bob1, 0, 0, note_bump)
    })
    it('SAD_CASE :: should not create note if inputs are invalid', async () => {
      await airdrop(provider.connection, bob.publicKey)
      let should_fail = 'This Should Fail'
      try {
        const [note_pkey, note_bump] = getNoteAddress(title_bob2, bob.publicKey, program.programId)
        const tx = await program.methods
          .initialize(title_bob2, content_bob2)
          .accounts({
            noteAuthority: bob.publicKey,
            note: note_pkey,
            treasury: bad_treasury.publicKey,
            systemProgram: anchor.web3.SystemProgram.programId,
          })
          .signers([bob])
          .rpc({ commitment: 'confirmed' })

        console.log(`Tx Signature:  ${tx}`)
      } catch (e) {
        // console.error(e)

        assert.strictEqual(e.error.errorMessage, 'Invalid Treasury')
        should_fail = 'Failed'
      }
      assert.strictEqual(should_fail, 'Failed', 'Should have failed with invalid treasury error')
    })
  })

  describe('add_reaction', function () {
    it('HAPPY_CASE :: should be able to add correct reactions to note', async () => {
      await airdrop(provider.connection, alice.publicKey)

      const [note_pkey, note_bump] = getNoteAddress(title_bob1, bob.publicKey, program.programId)
      const [reaction_pkey, reaction_bump] = getReactionAddress(alice.publicKey, note_pkey, program.programId)

      const tx = await program.methods
        .likeNote()
        .accounts({
          reactionAuthor: alice.publicKey,
          note: note_pkey,
          noteReaction: reaction_pkey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([alice])
        .rpc({ commitment: 'confirmed' })
      console.log(`add_reaction HAPPY_CASE Tx Signature:  ${tx}`)

      await checkNote(program, note_pkey, bob.publicKey, title_bob1, content_bob1, 1, 0, note_bump)
      await checkReaction(program, reaction_pkey, alice.publicKey, note_pkey, reaction_bump)
    })
    it('SAD_CASE :: should not be able to like the same tweet twice twice', async () => {
      const [note_pkey, note_bump] = getNoteAddress(title_bob1, bob.publicKey, program.programId)
      const [reaction_pkey, reaction_bump] = getReactionAddress(alice.publicKey, note_pkey, program.programId)

      let should_fail = 'This should fail'
      try {
        await program.methods
          .likeNote()
          .accounts({
            reactionAuthor: alice.publicKey,
            note: note_pkey,
            noteReaction: reaction_pkey,
            systemProgram: anchor.web3.SystemProgram.programId,
          })
          .signers([alice])
          .rpc({ commitment: 'confirmed' })
      } catch (e) {
        // console.error(e)
        should_fail = 'Failed'
        assert(
          SolanaError.contains(e.logs, 'already in use'),
          "Expected 'already in use' error when trying to like the same tweet twice",
        )
      }
      assert.strictEqual(should_fail, 'Failed', 'Should not be able to like the same tweet twice')
      await checkNote(program, note_pkey, bob.publicKey, title_bob1, content_bob1, 1, 0, note_bump)
    })
  })

  describe('delete_note', function () {
    it('HAPPY_CASE :: owner should be able to delete note', async () => {
      const [note_pkey, note_bump] = getNoteAddress(title_bob1, bob.publicKey, program.programId)

      const tx = await program.methods
        .removeNote(title_bob1)
        .accounts({
          note: note_pkey,
          noteAuthority: bob.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([bob])
        .rpc({ commitment: 'confirmed' })

      console.log(`delete_note HAPPY_CASE Tx Signature:  ${tx}`)
    })

    it('SAD_CASE :: non-owner of notes should not be able to delete them', async () => {
      const [note_pkey, note_bump] = getNoteAddress(title_bob1, bob.publicKey, program.programId)
      let should_fail = 'This should fail'

      try {
        await program.methods
          .removeNote(title_bob1)
          .accounts({
            note: note_pkey,
            noteAuthority: alice.publicKey,
          })
          .signers([bob])
          .rpc({ commitment: 'confirmed' })
      } catch (e) {
        // console.error(e.message)
        should_fail = 'Failed'
        assert(e.message.includes('unknown signer'), 'Expected Failure')
      }
      assert.strictEqual(should_fail, 'Failed', "Should not be able to remove another user's notes")
    })
  })
})

async function airdrop(connection: Connection, address: PublicKey, amount: number = 1000 * LAMPORTS_PER_SOL) {
  await connection.confirmTransaction(await connection.requestAirdrop(address, amount), 'confirmed')
}

async function checkNote(
  program: anchor.Program<Twitter>,
  note: PublicKey,
  note_author?: PublicKey,
  title?: string,
  content?: string,
  likes?: number,
  dislikes?: number,
  bump?: number,
) {
  const noteData = await program.account.note.fetch(note)

  if (note_author) {
    assert.strictEqual(
      noteData.noteAuthor.toString(),
      note_author.toString(),
      `note author should be ${note_author.toString()} but was ${noteData.noteAuthor.toString()}`,
    )
  }
  if (title) {
    assert.strictEqual(noteData.title, title, `Note title should be "${title}" but was "${noteData.title}"`)
  }
  if (content) {
    assert.strictEqual(noteData.content, content, `Note content should be "${content}" but was "${noteData.content}"`)
  }
  if (likes || likes == 0) {
    assert.strictEqual(
      noteData.likes.toString(),
      new anchor.BN(likes).toString(),
      `Note likes should be ${likes} but was ${noteData.likes.toString()}`,
    )
  }
  if (dislikes || dislikes == 0) {
    assert.strictEqual(
      noteData.dislikes.toString(),
      new anchor.BN(dislikes).toString(),
      `Note dislikes should be ${dislikes} but was ${noteData.dislikes.toString()}`,
    )
  }
  if (bump) {
    assert.strictEqual(
      noteData.bump.toString(),
      bump.toString(),
      `Note bump should be ${bump} but was ${noteData.bump}`,
    )
  }
}

function getNoteAddress(title: string, author: PublicKey, programID: PublicKey) {
  return PublicKey.findProgramAddressSync(
    [anchor.utils.bytes.utf8.encode(title), anchor.utils.bytes.utf8.encode(NOTE_SEED), author.toBuffer()],
    programID,
  )
}

function getReactionAddress(author: PublicKey, note: PublicKey, programID: PublicKey) {
  return PublicKey.findProgramAddressSync(
    [anchor.utils.bytes.utf8.encode(NOTE_REACTION_SEED), author.toBuffer(), note.toBuffer()],
    programID,
  )
}

async function checkReaction(
  program: anchor.Program<Twitter>,
  reaction: PublicKey,
  reaction_author?: PublicKey,
  note?: PublicKey,
  bump?: number,
) {
  const reactionData = await program.account.reaction.fetch(reaction)

  if (reaction_author) {
    assert.strictEqual(
      reactionData.reactionAuthor.toString(),
      reaction_author.toString(),
      `Reaction author should be ${reaction_author.toString()} but was ${reactionData.reactionAuthor.toString()}`,
    )
  }
  if (note) {
    assert.strictEqual(
      reactionData.parentNote.toString(),
      note.toString(),
      `Reaction parent note should be ${note.toString()} but was ${reactionData.parentNote.toString()}`,
    )
  }
  if (bump) {
    assert.strictEqual(
      reactionData.bump.toString(),
      bump.toString(),
      `Reaction bump should be ${bump} but was ${reactionData.bump}`,
    )
  }
}

class SolanaError {
  static contains(logs, error): boolean {
    const match = logs?.filter((s) => s.includes(error))
    return Boolean(match?.length)
  }
}
