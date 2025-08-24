use crate::states::*;
use anchor_lang::prelude::*;

use crate::errors::NotesError;

pub fn delete_note(_ctx: Context<DeleteNoteContext>, _title: String) -> Result<()> {
    Ok(())
}

#[derive(Accounts)]
#[instruction(title:String)]

pub struct DeleteNoteContext<'info> {
    #[account(mut)]
    pub note_authority: Signer<'info>,
    #[account(
        mut,
        seeds=[
            b"",
            title.as_bytes(),
            NOTE_SEED.as_bytes(),
            note_authority.key().as_ref()
        ],
        bump,
        close=note_authority,
    )]
    pub note: Account<'info, Note>,
    pub system_program: Program<'info, System>,
}
