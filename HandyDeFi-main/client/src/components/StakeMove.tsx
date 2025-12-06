import { useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, TrendingUp, ShieldCheck, AlertCircle } from 'lucide-react';

export default function StakeMove() {
  const { isConnected, balance, stakedBalance, stake } = useWallet();
  const [amount, setAmount] = useState('');
  const [isStaking, setIsStaking] = useState(false);
  const { toast } = useToast();

  const amountNum = parseFloat(amount) || 0;
  const isValidAmount = amountNum > 0 && amountNum >= 50 && amountNum <= balance;

  async function handleStake() {
    if (!isValidAmount) return;
    setIsStaking(true);
    
    try {
      await stake(amountNum);
      setAmount('');
    } catch (error) {
      console.error('Staking error:', error);
    } finally {
      setIsStaking(false);
    }
  }

  const handleMax = () => {
    setAmount(balance.toFixed(2));
  };

  return (
    <Card className="w-full overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Stake $MOVE
          </CardTitle>
          <div className="bg-primary/10 text-primary text-xs font-medium px-2 py-1 rounded-full">
            APY 12.5%
          </div>
        </div>
        <CardDescription>
          Stake tokens to verify your profile and unlock Handyman jobs.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount to Stake</Label>
          <div className="relative">
            <Input 
              id="amount"
              type="number" 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              placeholder="0.00" 
              className="pr-16 font-mono"
              disabled={!isConnected}
              data-testid="input-stake-amount"
              min="0"
              step="0.01"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground pointer-events-none">
              MOVE
            </div>
          </div>
          {isConnected && (
            <div className="flex justify-between text-xs text-muted-foreground">
              <span data-testid="text-available-balance">Available: {balance.toFixed(2)} MOVE</span>
              <button 
                className="text-primary hover:underline" 
                onClick={handleMax}
                data-testid="button-max-stake"
              >
                Max
              </button>
            </div>
          )}
        </div>

        {amountNum > 0 && (
          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3 rounded-lg text-sm space-y-2">
            <div className="flex gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-blue-900 dark:text-blue-300">Stake Summary</p>
                <div className="text-blue-800 dark:text-blue-200 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Staking Amount:</span>
                    <span className="font-mono font-semibold" data-testid="text-stake-amount">{amountNum.toFixed(2)} MOVE</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Remaining Balance:</span>
                    <span className="font-mono" data-testid="text-remaining-balance">{(balance - amountNum).toFixed(2)} MOVE</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-blue-200 dark:border-blue-800">
                    <span>Total Staked After:</span>
                    <span className="font-mono font-semibold text-green-600 dark:text-green-400" data-testid="text-total-staked">{(stakedBalance + amountNum).toFixed(2)} MOVE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="bg-muted/50 p-3 rounded-lg text-xs space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Lock Period</span>
            <span className="font-medium">14 Days</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Minimum Stake</span>
            <span className="font-medium">50 MOVE</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Currently Staked</span>
            <span className="font-medium text-green-600 dark:text-green-400" data-testid="text-current-staked">{stakedBalance.toFixed(2)} MOVE</span>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        {isConnected ? (
          <Button 
            onClick={handleStake} 
            className="w-full font-medium" 
            disabled={isStaking || !isValidAmount}
            data-testid="button-stake-tokens"
          >
            {isStaking ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Staking...
              </>
            ) : (
              <>
                Stake Tokens
                <TrendingUp className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        ) : (
          <Button variant="secondary" className="w-full" disabled>
            Connect Wallet to Stake
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
