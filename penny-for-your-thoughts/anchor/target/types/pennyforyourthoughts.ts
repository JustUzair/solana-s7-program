/**
 * Program IDL in camelCase format in order to be used in JS/TS.
 *
 * Note that this is only a type helper and is not the actual IDL. The original
 * IDL can be found at `target/idl/pennyforyourthoughts.json`.
 */
export type Pennyforyourthoughts = {
  "address": "5erZghJAvf78S3pQBzwkaa5GH1C8gnuBBwtx4cxQJdfn",
  "metadata": {
    "name": "pennyforyourthoughts",
    "version": "0.1.0",
    "spec": "0.1.0",
    "description": "Created with Anchor"
  },
  "instructions": [
    {
      "name": "dislikeNote",
      "discriminator": [
        59,
        150,
        8,
        183,
        138,
        176,
        204,
        243
      ],
      "accounts": [
        {
          "name": "reactionAuthor",
          "writable": true,
          "signer": true
        },
        {
          "name": "note",
          "writable": true
        },
        {
          "name": "noteReaction",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": []
              },
              {
                "kind": "const",
                "value": [
                  78,
                  79,
                  84,
                  69,
                  95,
                  82,
                  69,
                  65,
                  67,
                  84,
                  73,
                  79,
                  78,
                  95,
                  83,
                  69,
                  69,
                  68
                ]
              },
              {
                "kind": "account",
                "path": "reactionAuthor"
              },
              {
                "kind": "account",
                "path": "note"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "initialize",
      "discriminator": [
        175,
        175,
        109,
        31,
        13,
        152,
        155,
        237
      ],
      "accounts": [
        {
          "name": "noteAuthority",
          "writable": true,
          "signer": true
        },
        {
          "name": "note",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": []
              },
              {
                "kind": "arg",
                "path": "title"
              },
              {
                "kind": "const",
                "value": [
                  78,
                  79,
                  84,
                  69,
                  95,
                  83,
                  69,
                  69,
                  68
                ]
              },
              {
                "kind": "account",
                "path": "noteAuthority"
              }
            ]
          }
        },
        {
          "name": "treasury",
          "writable": true
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "title",
          "type": "string"
        },
        {
          "name": "content",
          "type": "string"
        }
      ]
    },
    {
      "name": "likeNote",
      "discriminator": [
        86,
        13,
        211,
        141,
        221,
        207,
        142,
        37
      ],
      "accounts": [
        {
          "name": "reactionAuthor",
          "writable": true,
          "signer": true
        },
        {
          "name": "note",
          "writable": true
        },
        {
          "name": "noteReaction",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": []
              },
              {
                "kind": "const",
                "value": [
                  78,
                  79,
                  84,
                  69,
                  95,
                  82,
                  69,
                  65,
                  67,
                  84,
                  73,
                  79,
                  78,
                  95,
                  83,
                  69,
                  69,
                  68
                ]
              },
              {
                "kind": "account",
                "path": "reactionAuthor"
              },
              {
                "kind": "account",
                "path": "note"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": []
    },
    {
      "name": "removeNote",
      "discriminator": [
        89,
        77,
        60,
        97,
        240,
        231,
        241,
        179
      ],
      "accounts": [
        {
          "name": "noteAuthority",
          "writable": true,
          "signer": true
        },
        {
          "name": "note",
          "writable": true,
          "pda": {
            "seeds": [
              {
                "kind": "const",
                "value": []
              },
              {
                "kind": "arg",
                "path": "title"
              },
              {
                "kind": "const",
                "value": [
                  78,
                  79,
                  84,
                  69,
                  95,
                  83,
                  69,
                  69,
                  68
                ]
              },
              {
                "kind": "account",
                "path": "noteAuthority"
              }
            ]
          }
        },
        {
          "name": "systemProgram",
          "address": "11111111111111111111111111111111"
        }
      ],
      "args": [
        {
          "name": "title",
          "type": "string"
        }
      ]
    }
  ],
  "accounts": [
    {
      "name": "note",
      "discriminator": [
        203,
        75,
        252,
        196,
        81,
        210,
        122,
        126
      ]
    },
    {
      "name": "reaction",
      "discriminator": [
        226,
        61,
        100,
        191,
        223,
        221,
        142,
        139
      ]
    }
  ],
  "errors": [
    {
      "code": 6000,
      "name": "titleTooLong",
      "msg": "Cannot initialize, title too long"
    },
    {
      "code": 6001,
      "name": "contentTooLong",
      "msg": "Cannot initialize, content too long"
    },
    {
      "code": 6002,
      "name": "maxLikesReached",
      "msg": "Maximum number of Likes Reached"
    },
    {
      "code": 6003,
      "name": "maxDislikesReached",
      "msg": "Maximum number of Dislikes Reached"
    },
    {
      "code": 6004,
      "name": "minLikesReached",
      "msg": "Minimum number of Likes Reached"
    },
    {
      "code": 6005,
      "name": "minDislikesReached",
      "msg": "Minimum number of Dislikes Reached"
    },
    {
      "code": 6006,
      "name": "notEnoughLamportsToPostNote",
      "msg": "Not enough lamports sent"
    },
    {
      "code": 6007,
      "name": "invalidTreasury",
      "msg": "Invalid Treasury"
    }
  ],
  "types": [
    {
      "name": "note",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "noteAuthor",
            "type": "pubkey"
          },
          {
            "name": "title",
            "type": "string"
          },
          {
            "name": "content",
            "type": "string"
          },
          {
            "name": "likes",
            "type": "u64"
          },
          {
            "name": "dislikes",
            "type": "u64"
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "reaction",
      "type": {
        "kind": "struct",
        "fields": [
          {
            "name": "reactionAuthor",
            "type": "pubkey"
          },
          {
            "name": "parentNote",
            "type": "pubkey"
          },
          {
            "name": "reaction",
            "type": {
              "defined": {
                "name": "reactionType"
              }
            }
          },
          {
            "name": "bump",
            "type": "u8"
          }
        ]
      }
    },
    {
      "name": "reactionType",
      "type": {
        "kind": "enum",
        "variants": [
          {
            "name": "like"
          },
          {
            "name": "dislike"
          }
        ]
      }
    }
  ]
};
