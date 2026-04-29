import { useWallet } from './useWallet';
import { blockchainService } from '../services/blockchainService';

export const useContract = () => {
  const { provider, address } = useWallet();

  const getSigner = async () => {
    if (!provider) throw new Error('Provider not initialized');
    return provider.getSigner();
  };

  return {
    blockchainService,
    getSigner,
    isReady: !!provider && !!address,
  };
};
