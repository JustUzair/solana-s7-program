use anchor_lang::prelude::*;

use crate::errors::NotesError;
use crate::states::*;

pub fn add_reaction(ctx: Context<AddReactionContext>, reaction: ReactionType) -> Result<()> {
    let note_reaction = &mut ctx.accounts.note_reaction;

    note_reaction.reaction_author = ctx.accounts.reaction_author.key();
    note_reaction.parent_note = ctx.accounts.note.key();
    note_reaction.bump = ctx.bumps.note_reaction;
    note_reaction.reaction = reaction;

    match note_reaction.reaction {
        ReactionType::Like => {
            ctx.accounts.note.likes = ctx
                .accounts
                .note
                .likes
                .checked_add(1)
                .ok_or(NotesError::MaxLikesReached)?;
        }
        ReactionType::Dislike => {
            ctx.accounts.note.dislikes = ctx
                .accounts
                .note
                .dislikes
                .checked_add(1)
                .ok_or(NotesError::MaxDislikesReached)?;
        }
    }
    Ok(())
}

#[derive(Accounts)]
pub struct AddReactionContext<'info> {
    #[account(mut)]
    pub reaction_author: Signer<'info>,
    #[account(mut)]
    pub note: Account<'info, Note>,
    #[account(
        init,
        payer=reaction_author,
        space= 8 + Reaction::INIT_SPACE,
        seeds=[
            b"",
            NOTE_REACTION_SEED.as_bytes(),
            reaction_author.key.as_ref(),
            note.key().as_ref()
        ],
        bump,
    )]
    pub note_reaction: Account<'info, Reaction>,
    pub system_program: Program<'info, System>,
}
