import { useState, useMemo } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldCheck } from 'lucide-react';
import { AVAILABLE_JOBS } from './JobsList';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ConfirmJob() {
  const { isConnected } = useWallet();
  const { toast } = useToast();
  const [selectedJobId, setSelectedJobId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const selectedJob = useMemo(() => {
    return AVAILABLE_JOBS.find(job => job.id === selectedJobId);
  }, [selectedJobId]);

  async function handleConfirm() {
    if (!selectedJobId || !selectedJob) return;
    setIsLoading(true);
    
    // Simulate contract interaction
    await new Promise(resolve => setTimeout(resolve, 1800));
    
    setIsLoading(false);
    setSelectedJobId('');
    toast({
      title: "Completion Confirmed",
      description: `Funds released for "${selectedJob.title}" (Job ID: ${selectedJobId}). Transaction complete.`,
    });
  }

  return (
    <Card className="border-blue-500/20 shadow-sm hover:shadow-md transition-all">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600" />
          Confirm Completion
        </CardTitle>
        <CardDescription>Verify work and release funds.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="confirm-job-select" className="text-xs">Select Job</Label>
          <Select value={selectedJobId} onValueChange={setSelectedJobId}>
            <SelectTrigger id="confirm-job-select" disabled={!isConnected} className="h-8 text-sm">
              <SelectValue placeholder="Choose a job to confirm..." />
            </SelectTrigger>
            <SelectContent>
              {AVAILABLE_JOBS.map((job) => (
                <SelectItem key={job.id} value={job.id} className="text-sm">
                  <span className="font-mono">ID {job.id}:</span> {job.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedJob && (
          <div className="bg-muted/50 p-2 rounded text-xs space-y-1 border border-blue-500/20">
            <p className="font-semibold">{selectedJob.title}</p>
            <p className="text-muted-foreground">Amount: {selectedJob.amount} USDC</p>
            <p className="text-muted-foreground">Status: {selectedJob.status}</p>
          </div>
        )}

        <Button 
          onClick={handleConfirm} 
          className="w-full bg-blue-600 hover:bg-blue-700 text-white h-8 text-xs"
          disabled={!isConnected || isLoading || !selectedJobId}
        >
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Release Funds"}
        </Button>
      </CardContent>
    </Card>
  );
}
