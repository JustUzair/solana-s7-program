#![allow(unexpected_cfgs)]
use anchor_lang::prelude::*;

use crate::instructions::*;
pub mod errors;
pub mod instructions;
pub mod states;

declare_id!("7GUqEpNyGuyNXBJv4hu6QwWe2NrqiWqYBtXFCzeAS66N");

#[program]
pub mod pennyforyourthoughts {
    use super::*;

    pub fn initialize(ctx: Context<InitializeNote>, title: String, content: String) -> Result<()> {
        initialize_note(ctx, title, content)
    }
    pub fn like_note(ctx: Context<AddReactionContext>) -> Result<()> {
        add_reaction(ctx, states::ReactionType::Like)
    }
    pub fn dislike_note(ctx: Context<AddReactionContext>) -> Result<()> {
        add_reaction(ctx, states::ReactionType::Dislike)
    }
    pub fn remove_note(ctx: Context<DeleteNoteContext>, title: String) -> Result<()> {
        delete_note(ctx, title)
    }
}
