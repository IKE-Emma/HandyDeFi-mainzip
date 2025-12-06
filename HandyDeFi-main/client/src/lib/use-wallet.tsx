import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { getAccountBalance, stakeTokens, swapTokens, verifyTestnetConnection, getFaucetUrl, openFaucet, claimFromFaucet, getExplorerUrl } from './testnet-service';
import type { Transaction } from '@/components/TransactionConfirmation';

type WalletContextType = {
  isConnected: boolean;
  address: string | null;
  balance: number;
  stakedBalance: number;
  totalBalance: number;
  usdc: number;
  weusd: number;
  connect: () => Promise<void>;
  disconnect: () => void;
  isConnecting: boolean;
  user: any;
  stake: (amount: number) => Promise<void>;
  unstake: (amount: number) => Promise<void>;
  swap: (from: string, to: string, amount: number) => Promise<void>;
  withdraw: (token: string, recipient: string, amount: number) => Promise<void>;
  claimFaucetTokens: () => Promise<void>;
  refreshBalances: () => Promise<void>;
  pendingTransaction: Transaction | null;
  confirmTransaction: () => Promise<void>;
  rejectTransaction: () => void;
  isSigningTransaction: boolean;
  setPendingTransaction?: (tx: Transaction | null) => void;
  setTransactionCallback?: (callback: (() => Promise<void>) | null) => void;
  userEmail?: string | null;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [user, setUser] = useState(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [balance, setBalance] = useState(0);
  const [stakedBalance, setStakedBalance] = useState(0);
  const [usdc, setUsdc] = useState(0);
  const [weusd, setWeusd] = useState(0);
  const [isTestnet, setIsTestnet] = useState(import.meta.env.VITE_ENVIRONMENT === 'testnet');
  const [pendingTransaction, setPendingTransaction] = useState<Transaction | null>(null);
  const [isSigningTransaction, setIsSigningTransaction] = useState(false);
  const [transactionCallback, setTransactionCallback] = useState<(() => Promise<void>) | null>(null);
  const { toast } = useToast();

  // Fetch all balances from testnet
  const fetchBalances = async (addr: string) => {
    try {
      const moveBalance = await getAccountBalance(addr, 'MOVE');
      const usdcBalance = await getAccountBalance(addr, 'USDC');
      const weusdBalance = await getAccountBalance(addr, 'WEUSD');
      
      setBalance(moveBalance || 0);
      setUsdc(usdcBalance || 0);
      setWeusd(weusdBalance || 0);
      console.log(`Fetched balances: MOVE=${moveBalance}, USDC=${usdcBalance}, WEUSD=${weusdBalance}`);
    } catch (err) {
      console.warn('Could not fetch testnet balances:', err);
    }
  };

  // Check for Privy embedded wallet on mount and verify testnet
  useEffect(() => {
    const checkPrivyWallet = async () => {
      try {
        const privySessionStr = localStorage.getItem('privy_session');
        if (privySessionStr) {
          const privySession = JSON.parse(privySessionStr);
          if (privySession.address) {
            setAddress(privySession.address);
            setUser(privySession);
            setIsConnected(true);

            // Fetch initial balances from blockchain
            console.log('Fetching initial balances...');
            await fetchBalances(privySession.address);
          }
        }
      } catch (e) {
        console.error('Error checking privy wallet:', e);
      }
    };

    checkPrivyWallet();
  }, []);

  const connect = async () => {
    setIsConnecting(true);
    try {
      // Redirect to Privy login for embedded wallet creation
      window.location.href = '/privy-login';
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnect = () => {
    setIsConnected(false);
    setAddress(null);
    setUser(null);
    setBalance(0);
    setStakedBalance(0);
    setUsdc(0);
    setWeusd(0);
    localStorage.removeItem('privy_session');
    toast({
      title: "Wallet Disconnected",
      description: "Your Privy embedded wallet session has ended",
    });
  };

  const stake = async (amount: number) => {
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Stake amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (amount < 500) {
      toast({
        title: "Minimum Stake Required",
        description: "Minimum stake is 500 MOVE",
        variant: "destructive",
      });
      return;
    }

    if (amount > balance) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${balance} MOVE available`,
        variant: "destructive",
      });
      return;
    }

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'stake',
      from: address || 'Unknown',
      fromAmount: amount,
      fromToken: 'MOVE',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.001,
    };

    setPendingTransaction(tx);
    setTransactionCallback(() => async () => {
      try {
        setIsSigningTransaction(true);
        if (isTestnet && address) {
          await stakeTokens(address, amount, async (txData) => {
            return 'mock_tx_hash';
          });
        } else {
          await new Promise(resolve => setTimeout(resolve, 1200));
        }
        
        // Create stake record in database
        try {
          const stakeRes = await fetch('/api/stakes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ handymanId: address, amount: amount.toString() })
          });
          if (!stakeRes.ok) {
            console.error('Failed to create stake record:', stakeRes.statusText);
          }
        } catch (err) {
          console.error('Error creating stake record:', err);
        }
        
        let newBalance = 0;
        let newStaked = 0;
        
        setBalance(prevBalance => {
          newBalance = prevBalance - amount;
          return newBalance;
        });
        setStakedBalance(prevStaked => {
          newStaked = prevStaked + amount;
          return newStaked;
        });
        
        setPendingTransaction(null);
        
        setTimeout(() => {
          toast({
            title: "Staking Successful",
            description: `Successfully staked ${amount.toFixed(2)} MOVE. Available balance: ${newBalance.toFixed(2)} MOVE. Staked: ${newStaked.toFixed(2)} MOVE`,
          });
        }, 0);
      } catch (error) {
        toast({
          title: "Staking Failed",
          description: 'Could not stake tokens. Try again.',
          variant: "destructive",
        });
      } finally {
        setIsSigningTransaction(false);
      }
    });
  };

  const unstake = async (amount: number) => {
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Unstake amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (amount > stakedBalance) {
      toast({
        title: "Insufficient Staked Balance",
        description: `You only have ${stakedBalance} MOVE staked`,
        variant: "destructive",
      });
      return;
    }

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'unstake',
      from: address || 'Unknown',
      fromAmount: amount,
      fromToken: 'MOVE',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.001,
    };

    setPendingTransaction(tx);
    setTransactionCallback(() => async () => {
      try {
        setIsSigningTransaction(true);
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        let newBalance = 0;
        let newStaked = 0;
        
        setBalance(prevBalance => {
          newBalance = prevBalance + amount;
          return newBalance;
        });
        setStakedBalance(prevStaked => {
          newStaked = prevStaked - amount;
          return newStaked;
        });
        
        setPendingTransaction(null);
        
        setTimeout(() => {
          toast({
            title: "Unstaking Successful",
            description: `Successfully unstaked ${amount.toFixed(2)} MOVE. Available balance: ${newBalance.toFixed(2)} MOVE. Staked: ${newStaked.toFixed(2)} MOVE`,
          });
        }, 0);
      } catch (error) {
        toast({
          title: "Unstaking Failed",
          description: 'Could not unstake tokens. Try again.',
          variant: "destructive",
        });
      } finally {
        setIsSigningTransaction(false);
      }
    });
  };

  const swap = async (from: string, to: string, amount: number) => {
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Swap amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    if (from === 'MOVE' && amount > balance) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${balance} MOVE available`,
        variant: "destructive",
      });
      return;
    }
    if (from === 'USDC' && amount > usdc) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${usdc} USDC available`,
        variant: "destructive",
      });
      return;
    }
    if (from === 'WEUSD' && amount > weusd) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${weusd} WEUSD available`,
        variant: "destructive",
      });
      return;
    }

    const rates: Record<string, number> = {
      'MOVE-USDC': 1.2,
      'MOVE-WEUSD': 1.15,
      'USDC-MOVE': 1 / 1.2,
      'USDC-WEUSD': 1.15 / 1.2,
      'WEUSD-MOVE': 1 / 1.15,
      'WEUSD-USDC': 1.2 / 1.15,
    };

    const rate = rates[`${from}-${to}`] || 1;
    const receivedAmount = amount * rate;

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'swap',
      from: address || 'Unknown',
      fromAmount: amount,
      fromToken: from,
      toAmount: receivedAmount,
      toToken: to,
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.001,
    };

    setPendingTransaction(tx);
    setTransactionCallback(() => async () => {
      try {
        setIsSigningTransaction(true);
        if (isTestnet && address) {
          await swapTokens(address, from, to, amount, async (txData) => {
            return 'mock_tx_hash';
          });
        } else {
          await new Promise(resolve => setTimeout(resolve, 1500));
        }

        if (from === 'MOVE') setBalance(prev => prev - amount);
        if (from === 'USDC') setUsdc(prev => prev - amount);
        if (from === 'WEUSD') setWeusd(prev => prev - amount);

        if (to === 'MOVE') setBalance(prev => prev + receivedAmount);
        if (to === 'USDC') setUsdc(prev => prev + receivedAmount);
        if (to === 'WEUSD') setWeusd(prev => prev + receivedAmount);

        setPendingTransaction(null);
        
        setTimeout(() => {
          toast({
            title: "Swap Successful",
            description: `Swapped ${amount.toFixed(2)} ${from} for ${receivedAmount.toFixed(2)} ${to}`,
          });
        }, 0);
      } catch (error) {
        toast({
          title: "Swap Failed",
          description: 'Could not complete swap. Try again.',
          variant: "destructive",
        });
      } finally {
        setIsSigningTransaction(false);
      }
    });
  };

  const withdraw = async (token: string, recipient: string, amount: number) => {
    if (amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Withdrawal amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    const tokenBalance = token === 'MOVE' ? balance : token === 'USDC' ? usdc : weusd;
    if (amount > tokenBalance) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${tokenBalance} ${token} available`,
        variant: "destructive",
      });
      return;
    }

    if (!recipient || !recipient.startsWith('0x')) {
      toast({
        title: "Invalid Recipient",
        description: "Recipient address must be a valid Movement Network address (0x...)",
        variant: "destructive",
      });
      return;
    }

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'transfer',
      from: address || 'Unknown',
      to: recipient,
      fromAmount: amount,
      fromToken: token,
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.001,
    };

    setPendingTransaction(tx);
    setTransactionCallback(() => async () => {
      try {
        setIsSigningTransaction(true);
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (token === 'MOVE') setBalance(prev => prev - amount);
        if (token === 'USDC') setUsdc(prev => prev - amount);
        if (token === 'WEUSD') setWeusd(prev => prev - amount);

        setPendingTransaction(null);

        setTimeout(() => {
          toast({
            title: "Withdrawal Successful",
            description: `Sent ${amount.toFixed(2)} ${token} to ${recipient.slice(0, 10)}...${recipient.slice(-6)}`,
          });
        }, 0);
      } catch (error) {
        toast({
          title: "Withdrawal Failed",
          description: 'Could not complete withdrawal. Try again.',
          variant: "destructive",
        });
      } finally {
        setIsSigningTransaction(false);
      }
    });
  };

  const claimFaucetTokens = async () => {
    if (!address) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to claim faucet tokens",
        variant: "destructive",
      });
      return;
    }

    try {
      toast({
        title: "Claiming Tokens",
        description: "Requesting MOVE tokens from faucet...",
      });
      
      const result = await claimFromFaucet(address);
      
      if (result.success) {
        toast({
          title: "Tokens Claimed!",
          description: `Received ${result.amount} MOVE. ${result.txHash ? `TX: ${result.txHash.slice(0, 10)}...` : ''}`,
        });
        
        setTimeout(() => refreshBalances(), 3000);
      } else {
        toast({
          title: "Using Web Faucet",
          description: "Opening Movement Network faucet...",
        });
        openFaucet(address);
        setTimeout(() => refreshBalances(), 5000);
      }
    } catch (error) {
      console.error('Error claiming faucet tokens:', error);
      toast({
        title: "Opening Web Faucet",
        description: "Opening Movement Network faucet as fallback...",
      });
      openFaucet(address);
    }
  };

  const refreshBalances = async () => {
    if (address) {
      console.log('Manual balance refresh triggered');
      await fetchBalances(address);
    }
  };

  const confirmTransaction = async () => {
    if (transactionCallback) {
      const result = transactionCallback();
      if (result instanceof Promise) {
        await result;
      }
      setTransactionCallback(null);
    }
  };

  const rejectTransaction = () => {
    setPendingTransaction(null);
    setTransactionCallback(null);
    toast({
      title: "Transaction Cancelled",
      description: "Transaction was cancelled",
    });
  };

  return (
    <WalletContext.Provider value={{ 
      isConnected, 
      address, 
      balance, 
      stakedBalance,
      totalBalance: balance + stakedBalance,
      usdc,
      weusd,
      connect, 
      disconnect, 
      isConnecting, 
      user,
      stake,
      unstake,
      swap,
      withdraw,
      claimFaucetTokens,
      refreshBalances,
      pendingTransaction,
      confirmTransaction,
      rejectTransaction,
      isSigningTransaction,
      setPendingTransaction,
      setTransactionCallback,
      userEmail,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
}
