/**
 * Testnet Service - Handles all Movement Network Bardock interactions
 * Integrates with smart contracts for real on-chain operations
 */

// Movement Network Bardock Testnet endpoints
const RPC_URL = import.meta.env.VITE_MOVEMENT_RPC_URL || 'https://testnet.bardock.movementnetwork.xyz/v1';
const REST_URL = 'https://testnet.bardock.movementnetwork.xyz/v1';
const FAUCET_URL = import.meta.env.VITE_FAUCET_URL || 'https://faucet.testnet.bardock.movementnetwork.xyz';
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
  return FAUCET_URL;
}

/**
 * Normalizes address to proper format (0x + 64 hex chars)
 */
export function normalizeAddress(address: string): string {
  let normalizedAddress = address;
  if (!address.startsWith('0x')) {
    normalizedAddress = '0x' + address;
  }
  const hex = normalizedAddress.slice(2);
  return '0x' + hex.padStart(64, '0');
}

/**
 * Formats testnet address for faucet claim
 */
export function formatAddressForFaucet(address: string): string {
  return normalizeAddress(address);
}

/**
 * Claims MOVE tokens from the Movement Network Bardock faucet
 * Returns the amount claimed or throws an error
 */
export async function claimFromFaucet(address: string): Promise<{ success: boolean; txHash?: string; amount?: number; error?: string }> {
  try {
    const normalizedAddress = normalizeAddress(address);
    console.log(`Claiming from faucet for address: ${normalizedAddress}`);
    
    // Try the mint endpoint (Aptos-compatible faucet API)
    const response = await fetch(`${FAUCET_URL}/mint`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        address: normalizedAddress,
        amount: 100000000, // 1 MOVE (8 decimals)
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Faucet claim successful:', data);
      return {
        success: true,
        txHash: data.txnHash || data.hash || data.txHash,
        amount: 1, // 1 MOVE
      };
    }

    // Try alternative endpoint format (query params)
    const altResponse = await fetch(`${FAUCET_URL}/mint?address=${normalizedAddress}&amount=100000000`, {
      method: 'POST',
    });

    if (altResponse.ok) {
      const data = await altResponse.json();
      console.log('Faucet claim successful (alt endpoint):', data);
      return {
        success: true,
        txHash: data.txnHash || data.hash || data.txHash,
        amount: 1,
      };
    }

    // Try fund endpoint (some Aptos faucets use this)
    const fundResponse = await fetch(`${FAUCET_URL}/fund`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        address: normalizedAddress,
        amount: 100000000,
      }),
    });

    if (fundResponse.ok) {
      const data = await fundResponse.json();
      console.log('Faucet fund successful:', data);
      return {
        success: true,
        txHash: data.txnHash || data.hash,
        amount: 1,
      };
    }

    // If API calls fail, return error with instructions
    const errorText = await response.text();
    console.error('Faucet API error:', errorText);
    return {
      success: false,
      error: 'Faucet API temporarily unavailable. Try the web faucet instead.',
    };
  } catch (error) {
    console.error('Error claiming from faucet:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to claim from faucet',
    };
  }
}

/**
 * Opens faucet in new window for token claiming (fallback method)
 */
export function openFaucet(address: string): void {
  const normalizedAddress = normalizeAddress(address);
  console.log('Opening faucet with address:', normalizedAddress);
  
  // Open Movement faucet with network parameter
  const urlWithAddress = `https://faucet.movementnetwork.xyz/?network=bardock&address=${encodeURIComponent(normalizedAddress)}`;
  window.open(urlWithAddress, 'faucet', 'width=700,height=900');
}

/**
 * Gets the explorer URL for a transaction
 */
export function getExplorerUrl(txHash: string): string {
  return `https://explorer.movementnetwork.xyz/txn/${txHash}?network=bardock+testnet`;
}

/**
 * Gets the explorer URL for an account
 */
export function getAccountExplorerUrl(address: string): string {
  const normalizedAddress = normalizeAddress(address);
  return `https://explorer.movementnetwork.xyz/account/${normalizedAddress}?network=bardock+testnet`;
}
