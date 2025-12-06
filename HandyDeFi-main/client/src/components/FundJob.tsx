import { useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Banknote } from 'lucide-react';
import type { Transaction } from './TransactionConfirmation';

export default function FundJob() {
  const { isConnected, address, usdc, setPendingTransaction, setTransactionCallback } = useWallet();
  const { toast } = useToast();
  const [jobId, setJobId] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleFund() {
    if (!jobId || !amount) return;
    
    const fundAmount = parseFloat(amount);
    if (fundAmount > usdc) {
      toast({
        title: "Insufficient Balance",
        description: `You only have ${usdc} USDC available`,
        variant: "destructive",
      });
      return;
    }

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'fund_job',
      from: address || 'Unknown',
      fromAmount: fundAmount,
      fromToken: 'USDC',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.05,
      jobId: jobId,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };

    if (setPendingTransaction && setTransactionCallback) {
      setPendingTransaction(tx);
      setTransactionCallback(() => async () => {
        try {
          setIsLoading(true);
          await new Promise(resolve => setTimeout(resolve, 1500));
          setPendingTransaction(null);
          setJobId('');
          setAmount('');
          setTimeout(() => {
            toast({
              title: "Job Funded Successfully",
              description: `${fundAmount} USDC deposited into escrow for Job #${jobId}`,
            });
          }, 0);
        } finally {
          setIsLoading(false);
        }
      });
    }
  }

  return (
    <Card className="border-yellow-500/20 shadow-sm hover:shadow-md transition-all">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Banknote className="h-4 w-4 text-yellow-600" />
          Fund Job
        </CardTitle>
        <CardDescription>Deposit USDC into escrow for a job.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="fund-job-id" className="text-xs">Job ID</Label>
          <Input 
            id="fund-job-id" 
            placeholder="e.g. 123" 
            value={jobId}
            onChange={e => setJobId(e.target.value)}
            disabled={!isConnected}
            className="h-8 font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fund-amount" className="text-xs">Amount (USDC)</Label>
          <Input 
            id="fund-amount" 
            type="number"
            placeholder="e.g. 100" 
            value={amount}
            onChange={e => setAmount(e.target.value)}
            disabled={!isConnected}
            className="h-8 text-sm"
          />
        </div>
        <Button 
          onClick={handleFund} 
          className="w-full bg-yellow-600 hover:bg-yellow-700 text-white h-8 text-xs"
          disabled={!isConnected || isLoading || !jobId || !amount}
        >
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Fund Escrow"}
        </Button>
      </CardContent>
    </Card>
  );
}
