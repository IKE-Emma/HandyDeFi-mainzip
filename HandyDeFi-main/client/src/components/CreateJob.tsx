import { useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle } from 'lucide-react';

export default function CreateJob() {
  const { isConnected } = useWallet();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    location: '',
    currency: 'USDC' as 'USDC' | 'WEUSD' | 'MOVE'
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;
    
    setIsCreating(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsCreating(false);
    
    setFormData({ title: '', description: '', amount: '', location: '', currency: 'USDC' });
    
    toast({
      title: "Job Created",
      description: `Your job has been posted with ${formData.amount} ${formData.currency} on the Movement Network.`,
    });
  }

  return (
    <Card className="w-full border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Post a New Job</CardTitle>
        <CardDescription>Create an escrow-backed job for handymen to pick up.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input 
              id="title" 
              placeholder="e.g. Fix leaking sink" 
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
              disabled={!isConnected}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description" 
              placeholder="Describe the task in detail..." 
              rows={3}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              disabled={!isConnected}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <select
                id="currency"
                value={formData.currency}
                onChange={e => setFormData({...formData, currency: e.target.value as 'USDC' | 'WEUSD' | 'MOVE'})}
                disabled={!isConnected}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                data-testid="select-job-currency"
              >
                <option value="USDC">USDC</option>
                <option value="WEUSD">WEUSD</option>
                <option value="MOVE">MOVE</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Payment ({formData.currency})</Label>
              <Input 
                id="amount" 
                type="number" 
                placeholder="50.00" 
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
                disabled={!isConnected}
                data-testid="input-job-amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input 
                id="location" 
                placeholder="San Francisco, CA" 
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                disabled={!isConnected}
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full mt-2" 
            disabled={!isConnected || isCreating}
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Escrow...
              </>
            ) : (
              <>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Job
              </>
            )}
          </Button>
          
          {!isConnected && (
            <p className="text-xs text-center text-muted-foreground mt-2">
              Connect wallet to post jobs
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
