import { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';
import * as dotenv from 'dotenv';

dotenv.config();

const RPC_URL    = process.env.RPC_URL    || '';
const PRIVATE_KEY = process.env.PRIVATE_KEY || '';

if (!RPC_URL || !PRIVATE_KEY) {
  console.warn('⚠  hardhat.config.ts: RPC_URL or PRIVATE_KEY not set in .env — deployment will fail.');
}

const config: HardhatUserConfig = {
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    // Local Hardhat node for rapid testing
    hardhat: {},
    localhost: {
      url: 'http://127.0.0.1:8545',
    },
    // Sepolia testnet
    sepolia: {
      url: RPC_URL,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  paths: {
    sources:   './contracts',
    tests:     './test',
    cache:     './cache',
    artifacts: './artifacts',
  },
};

export default config;
