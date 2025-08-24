// Here we export some useful types and functions for interacting with the Anchor program.
import { address } from 'gill'
import { SolanaClusterId } from '@wallet-ui/react'
import { PENNYFORYOURTHOUGHTS_PROGRAM_ADDRESS } from './client/js'
import PennyforyourthoughtsIDL from '../target/idl/pennyforyourthoughts.json'

// Re-export the generated IDL and type
export { PennyforyourthoughtsIDL }

// This is a helper function to get the program ID for the Pennyforyourthoughts program depending on the cluster.
export function getPennyforyourthoughtsProgramId(cluster: SolanaClusterId) {
  switch (cluster) {
    case 'solana:devnet':
    case 'solana:testnet':
      // This is the program ID for the Pennyforyourthoughts program on devnet and testnet.
      return address('6z68wfurCMYkZG51s1Et9BJEd9nJGUusjHXNt4dGbNNF')
    case 'solana:mainnet':
    default:
      return PENNYFORYOURTHOUGHTS_PROGRAM_ADDRESS
  }
}

export * from './client/js'
