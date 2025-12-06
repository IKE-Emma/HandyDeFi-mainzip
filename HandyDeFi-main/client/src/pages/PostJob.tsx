import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useWallet } from '@/lib/use-wallet';
import type { Transaction } from '@/components/TransactionConfirmation';

export default function PostJob() {
  const [, setLocation] = useLocation();
  const { isConnected, userEmail, address, balance, setPendingTransaction, setTransactionCallback } = useWallet();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    currency: 'USDC',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCurrencyChange = (value: string) => {
    setFormData(prev => ({ ...prev, currency: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet to post a job",
        variant: "destructive",
      });
      return;
    }

    if (!formData.title || !formData.description || !formData.amount) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    // Show escrow creation transaction confirmation
    const jobAmount = parseFloat(formData.amount);
    const escrowTx: Transaction = {
      type: 'post_job',
      from: address || 'Unknown',
      fromAmount: jobAmount,
      fromToken: 'USDC',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.05,
      jobTitle: formData.title,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };

    if (setPendingTransaction && setTransactionCallback) {
      // Set callback to execute when user confirms
      setTransactionCallback(async () => {
        try {
          setIsLoading(true);
          
          // Step 1: Create escrow on-chain (simulated)
          console.log('Creating escrow for job:', {
            jobTitle: formData.title,
            amount: jobAmount,
            currency: formData.currency,
            contractAddress: '0x1::escrow',
            txHash: escrowTx.txHash,
          });
          
          // Simulate contract call delay
          await new Promise(resolve => setTimeout(resolve, 1200));
          
          // Step 2: Post job to marketplace after escrow creation
          const response = await fetch('/api/jobs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clientId: userEmail || address || 'anonymous',
              title: formData.title,
              description: formData.description,
              amount: formData.amount,
              currency: formData.currency,
              escrowId: escrowTx.txHash, // Link to escrow transaction
            }),
          });

          if (!response.ok) {
            throw new Error('Failed to post job');
          }

          const job = await response.json();
          
          // Clear transaction state
          setPendingTransaction(null);
          
          // Show success and redirect
          setTimeout(() => {
            toast({
              title: "Escrow Created & Job Posted",
              description: `Job "${formData.title}" is live with escrow on Movement Network Bardock`,
            });
            setLocation('/buyer-dashboard');
          }, 0);
        } catch (error) {
          console.error('Job posting error:', error);
          setPendingTransaction(null);
          toast({
            title: "Transaction Failed",
            description: "Could not create escrow or post job. Please try again.",
            variant: "destructive",
          });
        } finally {
          setIsLoading(false);
        }
      });
      
      // Set pending transaction AFTER callback to show confirmation modal
      setTimeout(() => setPendingTransaction(escrowTx), 0);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => setLocation('/buyer-dashboard')}
        className="mb-6"
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-3xl">Post a New Job</CardTitle>
          <CardDescription>
            Describe the work you need done and wait for talented workers to apply
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-base">Job Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g., Build React Dashboard, Design UI mockups"
                value={formData.title}
                onChange={handleChange}
                data-testid="input-title"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-base">Job Description</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="Describe the job in detail, requirements, and deliverables..."
                value={formData.description}
                onChange={handleChange}
                data-testid="input-description"
                className="min-h-[150px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-base">Budget Amount</Label>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  placeholder="e.g., 500"
                  value={formData.amount}
                  onChange={handleChange}
                  data-testid="input-amount"
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="currency" className="text-base">Currency</Label>
                <Select value={formData.currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger id="currency" data-testid="select-currency" className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MOVE">MOVE</SelectItem>
                    <SelectItem value="USDC">USDC</SelectItem>
                    <SelectItem value="WEUSD">WEUSD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Job Summary</h3>
              <p className="text-sm text-muted-foreground">
                {formData.title || 'Your job title'} • {formData.amount || '0'} {formData.currency}
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full h-11 bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
              disabled={isLoading || !isConnected}
              data-testid="button-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Posting Job...
                </>
              ) : (
                'Post Job'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
