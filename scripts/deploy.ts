import { ethers } from 'hardhat';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying MediLedger with account:', deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('Account balance:', ethers.formatEther(balance), 'ETH');

  // Deploy
  const MediLedger = await ethers.getContractFactory('MediLedger');
  const contract   = await MediLedger.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log('✅ MediLedger deployed to:', address);

  // ── Export ABI for frontend consumption ────────────────────────────
  const artifactPath = path.join(
    __dirname,
    '../artifacts/contracts/MediLedger.sol/MediLedger.json'
  );

  if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf-8'));
    const abiDest  = path.join(__dirname, '../src/blockchain/abi/MediLedger.json');

    fs.mkdirSync(path.dirname(abiDest), { recursive: true });
    fs.writeFileSync(abiDest, JSON.stringify(artifact.abi, null, 2));
    console.log('📄 ABI exported to src/blockchain/abi/MediLedger.json');
  } else {
    console.warn('⚠  Artifact not found — compile first with: npx hardhat compile');
  }

  // ── Print env var reminder ─────────────────────────────────────────
  console.log('\n─────────────────────────────────────────────');
  console.log('Add this to your frontend .env file:');
  console.log(`VITE_CONTRACT_ADDRESS=${address}`);
  console.log(`VITE_CHAIN_ID=11155111`);
  console.log('─────────────────────────────────────────────\n');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
