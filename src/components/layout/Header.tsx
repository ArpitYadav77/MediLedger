import React from 'react';
import { Bell, Search, User, Menu, Wallet } from 'lucide-react';
import { useWallet } from '../../blockchain/hooks/useWallet';

export const Header = () => {
  const { isConnected, address, isConnecting, connectWallet, disconnectWallet } = useWallet();

  const formatAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <button className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
          <Menu size={20} />
        </button>
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search batches, drugs, ID..." 
            className="w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        {isConnected && address ? (
          <button 
            onClick={disconnectWallet}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-600 border border-green-200 rounded-full text-sm font-medium hover:bg-green-100 transition-colors"
          >
            <Wallet size={16} />
            <span>{formatAddress(address)}</span>
          </button>
        ) : (
          <button 
            onClick={connectWallet}
            disabled={isConnecting}
            className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 border border-slate-200 rounded-full text-sm font-medium hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <Wallet size={16} />
            <span>{isConnecting ? 'Connecting...' : 'Connect Wallet'}</span>
          </button>
        )}
        <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
        </button>
        <div className="h-8 w-px bg-slate-200 mx-1"></div>
        <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
          <User size={18} />
        </button>
      </div>
    </header>
  );
};
