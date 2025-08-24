use anchor_lang::prelude::*;

pub const TREASURY_PUBKEY: &str = "D7ArL2MbrGEFTgjNyLBxSPN77kvreFmpVurHypZtPsp8";

pub const TITLE_LENGTH: usize = 32;
pub const CONTENT_LENGTH: usize = 500;

pub const NOTE_SEED: &str = "NOTE_SEED";
pub const NOTE_REACTION_SEED: &str = "NOTE_REACTION_SEED";

pub const NOTES_POST_COST: u64 = 1_000_000; // 0.001 SOL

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
