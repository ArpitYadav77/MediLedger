export const SUPPORTED_CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID || 11155111); // Sepolia by default

export const NETWORK_CONFIG = {
  chainId: `0x${SUPPORTED_CHAIN_ID.toString(16)}`,
  chainName: 'Sepolia Testnet',
  nativeCurrency: {
    name: 'Sepolia Ether',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: [import.meta.env.VITE_RPC_URL || 'https://rpc.sepolia.org'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
};
