/**
 * Testnet Service - Handles all Movement Network Bardock interactions
 * Integrates with smart contracts for real on-chain operations
 */

const RPC_URL = import.meta.env.VITE_MOVEMENT_RPC_URL || 'https://bardock.movementlabs.xyz/v1';
const REST_URL = (import.meta.env.VITE_MOVEMENT_RPC_URL || 'https://bardock.movementlabs.xyz/v1').replace('/v1', '');
const ESCROW_CONTRACT = import.meta.env.VITE_ESCROW_CONTRACT_ADDRESS || '0x1';
const STAKING_CONTRACT = import.meta.env.VITE_STAKING_CONTRACT_ADDRESS || '0x2';
const SWAP_CONTRACT = import.meta.env.VITE_SWAP_CONTRACT_ADDRESS || '0x3';

export interface TestnetAccount {
  address: string;
  publicKey: string;
  sequenceNumber: number;
}

/**
 * Fetches account balance from Movement testnet
 */
export async function getAccountBalance(address: string, tokenType: 'MOVE' | 'USDC' | 'WEUSD' = 'MOVE'): Promise<number> {
  try {
    // Normalize address format - must be 0x + hex (auto-padded)
    let normalizedAddress = address.startsWith('0x') ? address : `0x${address}`;
    
    console.log(`Fetching ${tokenType} balance for address: ${normalizedAddress}`);

    // Try REST API endpoint first (more reliable)
    try {
      const restResponse = await fetch(`${REST_URL}/accounts/${normalizedAddress}/resources`, {
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
        },
      });

      if (restResponse.ok) {
        const resources = await restResponse.json();
        console.log(`REST response - Found ${Array.isArray(resources) ? resources.length : 0} resources`);

        if (Array.isArray(resources)) {
          for (const resource of resources) {
            const typeStr = (resource.type || '') as string;
            
            // For MOVE - look for first CoinStore (native token)
            if (tokenType === 'MOVE') {
              if (typeStr.includes('CoinStore')) {
                const data = resource.data as any;
                if (data?.coin?.value) {
                  const balance = parseInt(data.coin.value) / 1e8;
                  console.log(`✓ Found MOVE balance via REST: ${balance}`);
                  return balance;
                }
              }
            } else if (tokenType === 'USDC') {
              if (typeStr.includes('CoinStore') && typeStr.includes('USDC')) {
                const data = resource.data as any;
                if (data?.coin?.value) {
                  const balance = parseInt(data.coin.value) / 1e6;
                  console.log(`✓ Found USDC balance via REST: ${balance}`);
                  return balance;
                }
              }
            } else if (tokenType === 'WEUSD') {
              if (typeStr.includes('CoinStore') && typeStr.includes('WEUSD')) {
                const data = resource.data as any;
                if (data?.coin?.value) {
                  const balance = parseInt(data.coin.value) / 1e8;
                  console.log(`✓ Found WEUSD balance via REST: ${balance}`);
                  return balance;
                }
              }
            }
          }
        }
      }
    } catch (restError) {
      console.log('REST endpoint failed, trying JSON-RPC:', restError);
    }

    // Fallback to JSON-RPC
    const rpcResponse = await fetch(`${RPC_URL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'get_account_resources',
        params: [normalizedAddress],
      }),
    });

    const rpcData = await rpcResponse.json();
    
    if (rpcData.result && Array.isArray(rpcData.result)) {
      for (const resource of rpcData.result) {
        const typeStr = (resource.type || '') as string;
        
        if (tokenType === 'MOVE' && typeStr.includes('CoinStore')) {
          const data = resource.data as any;
          if (data?.coin?.value) {
            const balance = parseInt(data.coin.value) / 1e8;
            console.log(`✓ Found MOVE balance via JSON-RPC: ${balance}`);
            return balance;
          }
        } else if (tokenType === 'USDC' && typeStr.includes('CoinStore') && typeStr.includes('USDC')) {
          const data = resource.data as any;
          if (data?.coin?.value) {
            const balance = parseInt(data.coin.value) / 1e6;
            console.log(`✓ Found USDC balance via JSON-RPC: ${balance}`);
            return balance;
          }
        } else if (tokenType === 'WEUSD' && typeStr.includes('CoinStore') && typeStr.includes('WEUSD')) {
          const data = resource.data as any;
          if (data?.coin?.value) {
            const balance = parseInt(data.coin.value) / 1e8;
            console.log(`✓ Found WEUSD balance via JSON-RPC: ${balance}`);
            return balance;
          }
        }
      }
    }

    console.log(`No ${tokenType} balance found`);
    return 0;
  } catch (error) {
    console.error(`Error fetching ${tokenType} balance for ${address}:`, error);
    return 0;
  }
}

/**
 * Stakes MOVE tokens on testnet via smart contract
 */
export async function stakeTokens(
  walletAddress: string,
  amount: number,
  signTransaction: (tx: any) => Promise<string>
): Promise<string> {
  try {
    // Simulate testnet transaction
    const txData = {
      sender: walletAddress,
      function: `${STAKING_CONTRACT}::staking::stake`,
      args: [amount.toString()],
      gas_budget: 5000,
    };

    // In production: Sign with Privy embedded wallet
    const txHash = await signTransaction(txData);
    return txHash;
  } catch (error) {
    console.error('Error staking tokens:', error);
    throw new Error('Failed to stake tokens');
  }
}

/**
 * Performs token swap on testnet
 */
export async function swapTokens(
  walletAddress: string,
  fromToken: string,
  toToken: string,
  amount: number,
  signTransaction: (tx: any) => Promise<string>
): Promise<string> {
  try {
    const txData = {
      sender: walletAddress,
      function: `${SWAP_CONTRACT}::swap::swap`,
      args: [fromToken, toToken, amount.toString()],
      gas_budget: 5000,
    };

    const txHash = await signTransaction(txData);
    return txHash;
  } catch (error) {
    console.error('Error swapping tokens:', error);
    throw new Error('Failed to swap tokens');
  }
}

/**
 * Creates escrow for job payment on testnet
 */
export async function createEscrow(
  clientAddress: string,
  handymanAddress: string,
  jobId: string,
  amount: number,
  signTransaction: (tx: any) => Promise<string>
): Promise<string> {
  try {
    const txData = {
      sender: clientAddress,
      function: `${ESCROW_CONTRACT}::escrow::create_escrow`,
      args: [handymanAddress, jobId, amount.toString()],
      gas_budget: 10000,
    };

    const txHash = await signTransaction(txData);
    return txHash;
  } catch (error) {
    console.error('Error creating escrow:', error);
    throw new Error('Failed to create escrow');
  }
}

/**
 * Releases escrow payment on testnet
 */
export async function releaseEscrow(
  clientAddress: string,
  escrowId: string,
  signTransaction: (tx: any) => Promise<string>
): Promise<string> {
  try {
    const txData = {
      sender: clientAddress,
      function: `${ESCROW_CONTRACT}::escrow::release_payment`,
      args: [escrowId],
      gas_budget: 5000,
    };

    const txHash = await signTransaction(txData);
    return txHash;
  } catch (error) {
    console.error('Error releasing escrow:', error);
    throw new Error('Failed to release payment');
  }
}

/**
 * Checks if wallet is connected to correct testnet
 */
export async function verifyTestnetConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${RPC_URL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'get_ledger_info',
        params: [],
      }),
    });

    const data = await response.json();
    return !!data.result?.chain_id;
  } catch {
    return false;
  }
}

/**
 * Gets testnet faucet URL for getting test tokens
 */
export function getFaucetUrl(): string {
  return import.meta.env.VITE_FAUCET_URL || 'https://faucet.movementlabs.xyz/';
}

/**
 * Formats testnet address for faucet claim
 */
export function formatAddressForFaucet(address: string): string {
  // Remove 0x prefix if present for some faucets
  return address.startsWith('0x') ? address.slice(2) : address;
}

/**
 * Opens faucet in new window for token claiming
 */
export function openFaucet(address: string): void {
  const faucetUrl = getFaucetUrl();
  
  // Ensure address is properly formatted (0x + 64 hex chars)
  let normalizedAddress = address;
  if (!address.startsWith('0x')) {
    normalizedAddress = '0x' + address;
  }
  // Pad to 64 characters
  const hex = normalizedAddress.slice(2);
  normalizedAddress = '0x' + hex.padStart(64, '0');
  
  console.log('Opening faucet with address:', normalizedAddress);
  
  // Try to open with address parameter
  const urlWithAddress = `${faucetUrl}?address=${encodeURIComponent(normalizedAddress)}`;
  window.open(urlWithAddress, 'faucet', 'width=600,height=800');
}
