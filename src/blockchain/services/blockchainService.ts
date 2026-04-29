import { BrowserProvider, Contract } from 'ethers';
import type { Signer } from 'ethers';
import { CONTRACT_ADDRESS, CONTRACT_ABI } from '../config/contract';
import type { BatchOnChain, StakeholderRole } from '../types';
import { OnChainBatchStatus } from '../types';

class BlockchainService {
  // ── Helpers ────────────────────────────────────────────────────────────────

  private getContract(providerOrSigner: BrowserProvider | Signer) {
    return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, providerOrSigner);
  }

  // ── Write functions (require MetaMask signer) ──────────────────────────────

  /**
   * Register a stakeholder wallet on-chain.
   * Only callable by the admin (contract deployer).
   * @param signer  MetaMask signer with admin privileges.
   * @param userAddress  Wallet address to register.
   * @param role  StakeholderRole enum value (1–4).
   */
  async registerStakeholder(
    signer: Signer,
    userAddress: string,
    role: StakeholderRole
  ) {
    const contract = this.getContract(signer);
    const tx = await contract.registerStakeholder(userAddress, role);
    return tx.wait();
  }

  /**
   * Write a new batch proof to the blockchain.
   * The batchId must match the MongoDB batchId so both layers stay in sync.
   */
  async createBatchOnChain(signer: Signer, batchId: string, drugName: string) {
    const contract = this.getContract(signer);
    const tx = await contract.createBatch(batchId, drugName);
    return tx.wait();
  }

  /**
   * Transfer batch custody to a new registered wallet on-chain.
   */
  async transferBatchOnChain(
    signer: Signer,
    batchId: string,
    newOwnerAddress: string
  ) {
    const contract = this.getContract(signer);
    const tx = await contract.transferBatch(batchId, newOwnerAddress);
    return tx.wait();
  }

  /**
   * Mark a batch as verified on-chain (any registered stakeholder may call this).
   */
  async verifyBatchOnChain(signer: Signer, batchId: string) {
    const contract = this.getContract(signer);
    const tx = await contract.verifyBatch(batchId);
    return tx.wait();
  }

  // ── Read functions (read-only provider, no gas) ────────────────────────────

  /**
   * Fetch the immutable batch proof from the blockchain.
   * Returns null if the batch does not exist on-chain.
   */
  async getBatchFromChain(
    provider: BrowserProvider,
    batchId: string
  ): Promise<BatchOnChain | null> {
    try {
      const contract = this.getContract(provider);
      const data = await contract.getBatch(batchId);

      return {
        batchId:      data.batchId_,
        drugName:     data.drugName_,
        manufacturer: data.manufacturer_,
        currentOwner: data.currentOwner_,
        createdAt:    Number(data.createdAt_) * 1000, // convert to ms
        verified:     data.verified_,
        status:       Number(data.status_) as OnChainBatchStatus,
      };
    } catch {
      // Batch not found on-chain (reverts with "batch does not exist")
      return null;
    }
  }

  /**
   * Check whether a specific batch has been verified on-chain (gas-free view).
   */
  async isBatchVerified(provider: BrowserProvider, batchId: string): Promise<boolean> {
    try {
      const contract = this.getContract(provider);
      return await contract.isBatchVerified(batchId);
    } catch {
      return false;
    }
  }

  /**
   * Get the on-chain role of a wallet address (0 = unregistered).
   */
  async getStakeholderRole(provider: BrowserProvider, address: string): Promise<number> {
    try {
      const contract = this.getContract(provider);
      return Number(await contract.getRole(address));
    } catch {
      return 0;
    }
  }
}

export const blockchainService = new BlockchainService();
