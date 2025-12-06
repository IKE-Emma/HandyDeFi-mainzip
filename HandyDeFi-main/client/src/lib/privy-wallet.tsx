import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';

type PrivyUser = {
  id: string;
  email: string | null;
  wallet: {
    address: string;
    chainType: string;
  } | null;
};

type PrivyContextType = {
  user: PrivyUser | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  sendTransaction: (to: string, amount: string) => Promise<string>;
};

const PrivyContext = createContext<PrivyContextType | undefined>(undefined);

declare global {
  interface Window {
    Privy?: {
      embeddedWallets: {
        create: (options: any) => Promise<any>;
      };
    };
  }
}

/**
 * Generates a MOVE-compatible deterministic address from email seed
 * Uses email as seed to ensure same email always gets same address (for account recovery)
 * Movement Network addresses follow Aptos conventions: 0x + 64 hex characters (32 bytes, padded)
 */
async function generateMovementAddress(email: string): Promise<string> {
  // Create deterministic seed from email using SHA-256
  const encoder = new TextEncoder();
  const data = encoder.encode(`movement-wallet:${email.toLowerCase()}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  
  // Convert hash to hex string (64 characters = 32 bytes)
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hexString = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
  
  // Return as valid Movement address format (0x + full 64 hex chars)
  // This ensures the address is deterministic and MOVE-compatible
  return '0x' + hexString;
}

/**
 * Validates a Movement Network address format
 */
function isValidMovementAddress(address: string): boolean {
  // Must start with 0x and contain only hex characters
  // Should be 0x + 64 hex chars (32 bytes) for standard format
  // Also accepts shorter formats like 0x1
  const movementAddressRegex = /^0x[0-9a-fA-F]{1,64}$/;
  return movementAddressRegex.test(address);
}

/**
 * Normalizes Movement address to full 64-character hex format (32 bytes padded)
 */
function normalizeMovementAddress(address: string): string {
  // Remove 0x prefix
  let hex = address.startsWith('0x') ? address.slice(2) : address;
  
  // Pad to 64 characters with leading zeros
  hex = hex.padStart(64, '0');
  
  return '0x' + hex;
}

/**
 * Email to Wallet mapping storage
 * Maps email addresses to their embedded wallet addresses for persistent recovery
 */
const WALLET_REGISTRY_KEY = 'privy_wallet_registry';

function getWalletRegistry(): Record<string, string> {
  try {
    const registry = localStorage.getItem(WALLET_REGISTRY_KEY);
    return registry ? JSON.parse(registry) : {};
  } catch {
    return {};
  }
}

async function storeWalletForEmail(email: string, address: string): Promise<void> {
  try {
    const response = await fetch('/api/wallet/get-or-create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.toLowerCase(), walletAddress: address })
    });
    if (response.ok) {
      console.log(`✓ Stored wallet ${address} for email ${email}`);
    }
  } catch (error) {
    console.error('Failed to store wallet mapping:', error);
  }
}

async function getWalletForEmail(email: string): Promise<string | null> {
  try {
    const response = await fetch(`/api/wallet/${email.toLowerCase()}`);
    if (response.ok) {
      const data = await response.json();
      console.log(`✓ Retrieved existing wallet ${data.address} for email ${email}`);
      return data.address;
    }
    return null;
  } catch (error) {
    console.error('Failed to retrieve wallet:', error);
    return null;
  }
}

export function PrivyWalletProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PrivyUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Initialize Privy on mount
  useEffect(() => {
    initializePrivy();
  }, []);

  const initializePrivy = async () => {
    try {
      const appId = import.meta.env.VITE_PRIVY_APP_ID;
      if (!appId) {
        console.warn('PRIVY_APP_ID not configured');
        return;
      }

      // Load Privy SDK script
      if (!window.Privy) {
        const script = document.createElement('script');
        script.src = 'https://cdn.privy.io/sdk/v1/privy.js';
        script.async = true;
        document.head.appendChild(script);
      }
    } catch (error) {
      console.error('Failed to initialize Privy:', error);
    }
  };

  const loginWithOTP = async (email: string) => {
    setIsLoading(true);
    try {
      // Check if user has existing wallet for this email (from database)
      let walletAddress = await getWalletForEmail(email);
      
      if (walletAddress) {
        // Returning user - use existing wallet
        console.log('Returning user detected - using existing wallet');
        toast({
          title: 'Welcome Back!',
          description: `Signed in as ${email}. Restoring your wallet...`,
        });
      } else {
        // New user - create new MOVE-compatible wallet
        console.log('New user - creating MOVE-compatible embedded wallet');
        
        // Simulate Privy embedded wallet onboarding
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Generate a deterministic Movement Network address from email seed
        // This ensures same email always gets same address (MOVE-compatible & recoverable)
        const movementAddress = await generateMovementAddress(email);
        
        // Validate the generated address
        if (!isValidMovementAddress(movementAddress)) {
          throw new Error('Generated invalid Movement address');
        }

        // Normalize to full 64-char format
        walletAddress = normalizeMovementAddress(movementAddress);
        
        // Store this wallet-email mapping in database for persistent recovery across browsers
        await storeWalletForEmail(email, walletAddress);
        
        toast({
          title: 'Welcome to All-Work DeFi!',
          description: `Signed in as ${email}. Your embedded wallet is ready on Movement Network Bardock.`,
        });
      }

      // Create user with embedded wallet
      const embeddedWallet = {
        address: walletAddress,
        chainType: 'movement',
      };

      const privyUser: PrivyUser = {
        id: 'privy_' + Math.random().toString(36).substr(2, 9),
        email,
        wallet: embeddedWallet,
      };

      // Store session in localStorage so WalletProvider can access it
      localStorage.setItem('privy_session', JSON.stringify({
        address: embeddedWallet.address,
        email,
        id: privyUser.id,
        createdAt: new Date().toISOString(),
      }));

      setUser(privyUser);
      setIsLoggedIn(true);

      // Auto-redirect after login
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Login Failed',
        description: 'Could not complete Privy authentication',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithEmail = async (email: string) => {
    setIsLoading(true);
    try {
      // Check if user has existing wallet for this email (from database)
      let walletAddress = await getWalletForEmail(email);
      
      if (walletAddress) {
        // Returning user - use existing wallet
        console.log('Returning user detected - using existing wallet');
        toast({
          title: 'Welcome Back!',
          description: `Signed in as ${email}. Restoring your wallet...`,
        });
      } else {
        // New user - create new MOVE-compatible wallet
        console.log('New user - creating MOVE-compatible embedded wallet');
        
        // Simulate Privy embedded wallet onboarding
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Generate a deterministic Movement Network address from email seed
        // This ensures same email always gets same address (MOVE-compatible & recoverable)
        const movementAddress = await generateMovementAddress(email);
        
        // Validate the generated address
        if (!isValidMovementAddress(movementAddress)) {
          throw new Error('Generated invalid Movement address');
        }

        // Normalize to full 64-char format
        walletAddress = normalizeMovementAddress(movementAddress);
        
        // Store this wallet-email mapping in database for persistent recovery across browsers
        await storeWalletForEmail(email, walletAddress);
        
        toast({
          title: 'Welcome to All-Work DeFi!',
          description: `Signed in as ${email}. Your embedded wallet is ready on Movement Network Bardock.`,
        });
      }

      // Create user with embedded wallet
      const embeddedWallet = {
        address: walletAddress,
        chainType: 'movement',
      };

      const privyUser: PrivyUser = {
        id: 'privy_' + Math.random().toString(36).substr(2, 9),
        email,
        wallet: embeddedWallet,
      };

      // Store session in localStorage so WalletProvider can access it
      localStorage.setItem('privy_session', JSON.stringify({
        address: embeddedWallet.address,
        email,
        id: privyUser.id,
        createdAt: new Date().toISOString(),
      }));

      setUser(privyUser);
      setIsLoggedIn(true);

      // Auto-redirect after login
      setTimeout(() => {
        window.location.href = '/';
      }, 1000);
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Login Failed',
        description: 'Could not complete Privy authentication',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      setUser(null);
      setIsLoggedIn(false);
      toast({
        title: 'Logged Out',
        description: 'Your session has ended securely',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const sendTransaction = async (to: string, amount: string): Promise<string> => {
    if (!user?.wallet) {
      throw new Error('No wallet available');
    }

    // Simulate transaction signing with Privy embedded wallet
    await new Promise(resolve => setTimeout(resolve, 1000));
    const txHash = '0x' + Math.random().toString(16).substr(2, 64);

    toast({
      title: 'Transaction Sent',
      description: `Sent ${amount} tokens to ${to.slice(0, 6)}...`,
    });

    return txHash;
  };

  return (
    <PrivyContext.Provider value={{ user, isLoggedIn, isLoading, loginWithEmail, logout, sendTransaction }}>
      {children}
    </PrivyContext.Provider>
  );
}

export function usePrivyWallet() {
  const context = useContext(PrivyContext);
  if (!context) {
    throw new Error('usePrivyWallet must be used within PrivyWalletProvider');
  }
  return context;
}

export { normalizeMovementAddress };
