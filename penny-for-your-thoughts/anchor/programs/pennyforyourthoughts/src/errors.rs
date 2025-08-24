use anchor_lang::prelude::*;

#[error_code]
pub enum NotesError {
    #[msg("Cannot initialize, title too long")]
    TitleTooLong,
    #[msg("Cannot initialize, content too long")]
    ContentTooLong,
    #[msg("Maximum number of Likes Reached")]
    MaxLikesReached,
    #[msg("Maximum number of Dislikes Reached")]
    MaxDislikesReached,
    #[msg("Minimum number of Likes Reached")]
    MinLikesReached,
    #[msg("Minimum number of Dislikes Reached")]
    MinDislikesReached,
    #[msg("Not enough lamports sent")]
    NotEnoughLamportsToPostNote,
    #[msg("Invalid Treasury")]
    InvalidTreasury,
}
