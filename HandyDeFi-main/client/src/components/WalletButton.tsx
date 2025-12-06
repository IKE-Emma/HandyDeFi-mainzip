import { useWallet } from "@/lib/use-wallet";
import { Button } from "@/components/ui/button";
import { Loader2, Wallet, ChevronDown, Copy, Check, Droplet } from "lucide-react";
import { useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { openFaucet } from "@/lib/testnet-service";

export default function WalletButton() {
  const { isConnected, address, connect, disconnect, isConnecting, balance, stakedBalance, usdc, weusd, refreshBalances } = useWallet();
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast({
        title: "Address Copied!",
        description: `${address.slice(0, 6)}...${address.slice(-4)} copied to clipboard`,
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        {/* Desktop Balance Display */}
        <div className="hidden lg:flex flex-col items-end mr-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Balances</div>
          <div className="text-sm font-bold font-mono text-primary flex gap-2">
            <span data-testid="text-move-balance">{balance.toFixed(0)} MOVE</span>
            <span className="text-muted-foreground">•</span>
            <span data-testid="text-usdc-balance">{usdc.toFixed(0)} USDC</span>
          </div>
        </div>

        {/* Dropdown Menu for Balance Details */}
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(!isOpen)}
              className="font-mono border-primary/20 hover:bg-primary/5 hover:text-primary flex items-center gap-1"
              data-testid="button-wallet-dropdown"
            >
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
              {address?.slice(0, 6)}...{address?.slice(-4)}
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Wallet Details</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-2">
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-muted/50 border border-border/50">
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-muted-foreground mb-1">Address</div>
                  <div className="text-sm font-mono font-semibold truncate" title={address || ''} data-testid="text-wallet-address-full">
                    {address?.slice(0, 6)}...{address?.slice(-8)}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={copyAddress}
                  className="flex-shrink-0 h-6 w-6 p-0"
                  data-testid="button-copy-address"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-green-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </Button>
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Your Balances</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="px-2 py-3 space-y-2 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">MOVE (Available)</span>
                <span className="font-mono font-semibold" data-testid="text-dropdown-move">{balance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">MOVE (Staked)</span>
                <span className="font-mono font-semibold text-green-600 dark:text-green-400" data-testid="text-dropdown-staked">{stakedBalance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">USDC</span>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400" data-testid="text-dropdown-usdc">{usdc.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">WEUSD</span>
                <span className="font-mono font-semibold text-yellow-600 dark:text-yellow-400" data-testid="text-dropdown-weusd">{weusd.toFixed(2)}</span>
              </div>
            </div>
            <DropdownMenuSeparator />
            <div className="px-2 py-3 space-y-2">
              <Button 
                onClick={async () => {
                  if (address) {
                    openFaucet(address);
                    // Refresh balance immediately, then every 1 second for 15 seconds to catch the faucet claim
                    const startTime = Date.now();
                    const refreshInterval = setInterval(async () => {
                      await refreshBalances();
                      if (Date.now() - startTime > 15000) {
                        clearInterval(refreshInterval);
                      }
                    }, 1000);
                  }
                }}
                variant="outline"
                className="w-full text-xs flex items-center gap-1 justify-center"
                data-testid="button-claim-faucet"
              >
                <Droplet className="h-3.5 w-3.5" />
                Claim Testnet Tokens
              </Button>
              <Button 
                onClick={() => {
                  disconnect();
                  setIsOpen(false);
                }}
                variant="destructive"
                className="w-full text-xs"
                data-testid="button-disconnect"
              >
                Disconnect
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <Button 
      onClick={() => window.location.href = '/privy-login'}
      disabled={isConnecting}
      className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium shadow-lg shadow-primary/20 transition-all hover:shadow-primary/40"
      data-testid="button-connect-wallet"
    >
      {isConnecting ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="mr-2 h-4 w-4" />
          Connect with Privy
        </>
      )}
    </Button>
  );
}
