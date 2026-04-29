import { useWalletContext } from '../WalletProvider';

export const useWallet = () => {
  return useWalletContext();
};
