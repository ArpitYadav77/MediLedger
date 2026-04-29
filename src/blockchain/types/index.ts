// ─────────────────────────────────────────────────────────────────────────────
//  Blockchain types for MediLedger frontend integration
// ─────────────────────────────────────────────────────────────────────────────

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  error: string | null;
}

/** Mirrors the on-chain Role enum (uint8) */
export enum StakeholderRole {
  None         = 0,
  Manufacturer = 1,
  Distributor  = 2,
  Retailer     = 3,
  Regulator    = 4,
}

/** Mirrors the on-chain BatchStatus enum (uint8) */
export enum OnChainBatchStatus {
  Created   = 0,
  InTransit = 1,
  Delivered = 2,
  Verified  = 3,
  Flagged   = 4,
}

/** Shape returned by getBatchFromChain() */
export interface BatchOnChain {
  batchId:      string;
  drugName:     string;
  manufacturer: string;   // Ethereum address
  currentOwner: string;   // Ethereum address
  createdAt:    number;   // Unix ms (already converted)
  verified:     boolean;
  status:       OnChainBatchStatus;
}
