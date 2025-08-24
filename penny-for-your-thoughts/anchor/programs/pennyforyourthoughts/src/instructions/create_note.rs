use anchor_lang::prelude::*;
use anchor_lang::solana_program::program::invoke;
use anchor_lang::solana_program::system_instruction::transfer;

use crate::errors::NotesError;
use crate::states::*;

pub fn initialize_note(ctx: Context<InitializeNote>, title: String, content: String) -> Result<()> {
    if content.as_bytes().len() > 500 {
        return err!(NotesError::ContentTooLong);
    }

    invoke(
        &transfer(
            &ctx.accounts.note_authority.key(),
            &ctx.accounts.treasury.key(),
            NOTES_POST_COST,
        ),
        &[
            ctx.accounts.note_authority.to_account_info(),
            ctx.accounts.treasury.to_account_info(),
            ctx.accounts.system_program.to_account_info(),
        ],
    )
    .map_err(|_| error!(NotesError::NotEnoughLamportsToPostNote))?;

    let note = &mut ctx.accounts.note;
    note.note_author = ctx.accounts.note_authority.key();
    note.title = title;
    note.content = content;
    note.likes = 0;
    note.dislikes = 0;
    note.bump = ctx.bumps.note;

    Ok(())
}

#[derive(Accounts)]
#[instruction(title:String)]
pub struct InitializeNote<'info> {
    #[account(mut)]
    pub note_authority: Signer<'info>,
    #[account(
        init,
        space = 8 + Note::INIT_SPACE,
        payer=note_authority,
        seeds=[
            b"",
            title.as_bytes(),
            NOTE_SEED.as_bytes(),
            note_authority.key().as_ref()
        ],
        bump
    )]
    pub note: Account<'info, Note>,

    #[account(mut, address = Pubkey::from_str_const(TREASURY_PUBKEY)@NotesError::InvalidTreasury)]
    pub treasury: SystemAccount<'info>,
    pub system_program: Program<'info, System>,
}
// from_str(TREASURY_PUBKEY).unwrap()
