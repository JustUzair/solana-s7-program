# Penny For Your Thoughts (PFYT)

**Deployed Frontend URL:** [https://pfyt-frontend.vercel.app](https://pfyt-frontend.vercel.app)

> Note: Sometimes the frontend interaction runs into double-spending issue, in such cases refreshing the program works
> **Solana Program ID:**
> Devnet: [`7GUqEpNyGuyNXBJv4hu6QwWe2NrqiWqYBtXFCzeAS66N`](https://explorer.solana.com/address/7GUqEpNyGuyNXBJv4hu6QwWe2NrqiWqYBtXFCzeAS66N?cluster=devnet)

---

## Project Overview

### Description

**Penny For Your Thoughts (PFYT)** is a decentralized application (dApp) on Solana that allows users to post and share their thoughts directly on-chain.

To prevent spamming, the program enforces a small SOL fee (in addition to standard network gas costs) whenever a user posts a thought. This ensures users are intentional about their submissions, keeps the blockchain free of junk data, and promotes sustainable on-chain storage practices.

By combining this mechanism with Solana’s transparency, immutability, and wallet-based ownership, PFYT creates a space for genuine, user-owned content on the blockchain.

The project is split into two major components:

1. **Frontend (Next.js + Tailwind)**: User-facing dApp where users can connect wallets, post thoughts, view others’ posts and react on them.
2. **Anchor Program**: On-chain Solana program that manages thoughts, account creation, and storage, with test cases covering happy and sad scenarios for each of the instructions.

This structure demonstrates the integration of a real-world frontend with a custom Solana program, managing the complexity of building and deploying in two separate environments.

---

### Key Features

- **Post Thoughts**: Share short messages directly on-chain, tied to your wallet.
- **Immutable Storage**: Thoughts are stored in Solana accounts, guaranteeing authenticity and censorship resistance.
- **Wallet-Linked Posts**: Every post is permanently associated with the poster’s public key.
- **View All Thoughts**: Browse all user-submitted thoughts fetched directly from the blockchain.
- **React to Thoughts**: Interact with the community by reacting to posted thoughts.

---

### How to Use the dApp

1. **Connect Wallet** – Connect your Solana wallet (e.g., Solflare, Phantom).
2. **Post a Thought** – Enter your message and sign the transaction to store it on-chain.
3. **View Feed** – Browse all thoughts stored by different users.
4. **React to Thoughts** – Choose a post and sign the transaction to store your reaction on-chain.

---

## Program Architecture

### PDA Usage

The program uses **Program Derived Addresses (PDAs)** to ensure deterministic and secure account creation for each user and their thoughts.

**PDAs Used:**

- **Notes PDA**: Derived from seeds like
  `seeds=[
    b"",
    title.as_bytes(),
    NOTE_SEED.as_bytes(),
    note_authority.key().as_ref()
]`
  , ensuring each user has a unique, wallet-linked storage for their notes (thoughts), that only they can remove

- **Reactions PDA**: Derived from seeds like
  `seeds=[
    b"",
    NOTE_REACTION_SEED.as_bytes(),
    reaction_author.key.as_ref(),
    note.key().as_ref()
]`
  , ensuring each user has a unique, wallet-linked storage for their reactions on notes that only they can operate on.

---

### Program Instructions

**Instructions Implemented:**

- **Initialize**: Can be done using `initialize`, this create a Note PDA to store a user’s notes.
- **Like & Dislike Note**: Can be done using `like_note`,
  `dislike_note`, they allow the user to save their reactions to the notes and store it in a separate PDA.
- **Remove Note**: Can be done using `remove_note`, this allows the owner of a particular note PDA to close their "Note" account and delete their post.

---

### Account Structure

```rust

#[derive(AnchorDeserialize, AnchorSerialize, Clone, InitSpace)]
pub enum ReactionType {
    Like,
    Dislike,
}

#[account]
#[derive(InitSpace)]
pub struct Note {
    pub note_author: Pubkey,
    #[max_len(TITLE_LENGTH)]
    pub title: String,
    #[max_len(CONTENT_LENGTH)]
    pub content: String,
    pub likes: u64,
    pub dislikes: u64,
    pub bump: u8,
}

#[account]
#[derive(InitSpace)]
pub struct Reaction {
    pub reaction_author: Pubkey,
    pub parent_note: Pubkey,
    pub reaction: ReactionType,
    pub bump: u8,
}

```

---

## Development & Deployment

Because the project is split into **two repos inside one folder structure**, setup is slightly different:

- **Frontend (React/Next.js)**

  ```bash
  cd frontend
  npm install
  npm run dev
  ```

- **Anchor Program**

  ```bash
  cd penny-for-your-thoughts/
  npm install
  npm run anchor build
  npm run anchor test
  ```

### Deployment Flow

You will need to `cd` further into the `anchor` dir inside of `penny-for-your-thoughts`, so for deployment you should be inside `penny-for-your-thoughts/anchor` dir

1. **Switch to Devnet**

   ```bash
   solana config set -u d
   ```

2. **Get Program ID**

   ```bash
   solana address -k ./target/deploy/pennyforyourthoughts-keypair.json
   ```

3. **Deploy to Devnet**

   ```bash
   anchor deploy --provider.cluster d --provider.wallet ./payer.json
   ```

4. **Sync Program ID**

   ```bash
   anchor keys sync
   ```

---

## Testing

### Test Coverage

The test suite validates both **successful scenarios (happy paths)** and **failure scenarios (unhappy paths)** to ensure program reliability and security.

**Happy Path Tests:**

- Successfully creates a note when provided with valid inputs.
- Allows users to add valid reactions to an existing note.
- Permits only the owner to delete their own note.

**Unhappy Path Tests:**

- Fails to create a note when inputs are invalid.
- Prevents a user from liking the same note more than once.
- Blocks non-owners from deleting notes they do not own.

### Running Tests

```bash
cd penny-for-your-thoughts/
anchor test
```

---

## Additional Notes for Evaluators

- This project was structured with **two separate environments** (frontend + on-chain program).
- Deployment is slightly more complex because the **frontend and Anchor program are independent repos** inside the same root directory.
- The dApp demonstrates **core Solana concepts**: PDA derivation, account ownership enforcement, and state persistence.
