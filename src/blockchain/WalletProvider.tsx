import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BrowserProvider } from 'ethers';
import type { WalletState } from './types';
import { NETWORK_CONFIG, SUPPORTED_CHAIN_ID } from './config/network';

interface WalletContextType extends WalletState {
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  provider: BrowserProvider | null;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<WalletState>({
    address: null,
    isConnected: false,
    isConnecting: false,
    chainId: null,
    error: null,
  });
  const [provider, setProvider] = useState<BrowserProvider | null>(null);

  const initWallet = async () => {
    if (window.ethereum) {
      const _provider = new BrowserProvider(window.ethereum);
      setProvider(_provider);
      
      try {
        const accounts = await _provider.listAccounts();
        const network = await _provider.getNetwork();
        
        if (accounts.length > 0) {
          setState((prev) => ({
            ...prev,
            address: accounts[0].address,
            isConnected: true,
            chainId: Number(network.chainId),
          }));
        }
      } catch (err) {
        console.error("Failed to connect silently", err);
      }

      window.ethereum.on('accountsChanged', (accounts: string[]) => {
        if (accounts.length > 0) {
          setState((prev) => ({ ...prev, address: accounts[0], isConnected: true }));
        } else {
          setState((prev) => ({ ...prev, address: null, isConnected: false }));
        }
      });

      window.ethereum.on('chainChanged', (chainId: string) => {
        setState((prev) => ({ ...prev, chainId: Number(chainId) }));
        window.location.reload();
      });
    }
  };

  useEffect(() => {
    initWallet();
    return () => {
      if (window.ethereum) {
        window.ethereum.removeAllListeners('accountsChanged');
        window.ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) {
      setState((prev) => ({ ...prev, error: 'Please install MetaMask' }));
      return;
    }

    try {
      setState((prev) => ({ ...prev, isConnecting: true, error: null }));
      
      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const _provider = new BrowserProvider(window.ethereum);
      const network = await _provider.getNetwork();
      
      if (Number(network.chainId) !== SUPPORTED_CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: NETWORK_CONFIG.chainId }],
          });
        } catch (switchError: any) {
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [NETWORK_CONFIG],
            });
          } else {
            throw switchError;
          }
        }
      }

      const signer = await _provider.getSigner();
      setState({
        address: await signer.getAddress(),
        isConnected: true,
        isConnecting: false,
        chainId: SUPPORTED_CHAIN_ID,
        error: null,
      });
      setProvider(_provider);
    } catch (err: any) {
      setState((prev) => ({ ...prev, isConnecting: false, error: err.message }));
    }
  };

  const disconnectWallet = () => {
    setState({
      address: null,
      isConnected: false,
      isConnecting: false,
      chainId: null,
      error: null,
    });
  };

  return (
    <WalletContext.Provider value={{ ...state, connectWallet, disconnectWallet, provider }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWalletContext = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWalletContext must be used within a WalletProvider');
  }
  return context;
};
