import { useState, useEffect, useMemo } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckSquare } from 'lucide-react';
import { AVAILABLE_JOBS } from './JobsList';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AcceptJob() {
  const { isConnected, stakedBalance } = useWallet();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedJobId, setSelectedJobId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const selectedJob = useMemo(() => {
    return AVAILABLE_JOBS.find(job => job.id === selectedJobId);
  }, [selectedJobId]);

  async function handleAccept() {
    if (!selectedJobId || !selectedJob) return;
    
    // Check minimum stake requirement
    if (stakedBalance < 500) {
      toast({
        title: "Insufficient Stake",
        description: `You need at least 500 MOVE staked to accept jobs. Current stake: ${stakedBalance} MOVE`,
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    // Simulate contract interaction
    await new Promise(resolve => setTimeout(resolve, 1200));

    setIsLoading(false);
    toast({
      title: "Job Accepted",
      description: `You have successfully accepted "${selectedJob.title}" (Job ID: ${selectedJobId}). Redirecting to job details...`,
    });
    
    // Save accepted job to localStorage
    const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
    if (!acceptedJobs.includes(selectedJobId)) {
      acceptedJobs.push(selectedJobId);
      localStorage.setItem('acceptedJobs', JSON.stringify(acceptedJobs));
    }
    
    // Navigate to job details
    setLocation(`/jobs/${selectedJobId}`);
  }

  return (
    <>
      <Card className="border-green-500/20 shadow-sm hover:shadow-md transition-all">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-green-600" />
            Accept Job
          </CardTitle>
          <CardDescription>Commit to a job as a handyman.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="accept-job-select" className="text-xs">Select Job</Label>
            <Select value={selectedJobId} onValueChange={setSelectedJobId}>
              <SelectTrigger id="accept-job-select" disabled={!isConnected} className="h-8 text-sm">
                <SelectValue placeholder="Choose a job..." />
              </SelectTrigger>
              <SelectContent>
                {AVAILABLE_JOBS.filter(job => job.status === "Open").map((job) => (
                  <SelectItem key={job.id} value={job.id} className="text-sm">
                    <span className="font-mono">ID {job.id}:</span> {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedJob && (
            <div className="bg-muted/50 p-2 rounded text-xs space-y-1 border border-green-500/20">
              <p className="font-semibold">{selectedJob.title}</p>
              <p className="text-muted-foreground">Amount: {selectedJob.amount} USDC</p>
              <p className="text-muted-foreground">Location: {selectedJob.location}</p>
            </div>
          )}

          <Button 
            onClick={handleAccept} 
            className="w-full bg-green-600 hover:bg-green-700 text-white h-8 text-xs"
            disabled={!isConnected || isLoading || !selectedJobId}
          >
            {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Accept Job"}
          </Button>
          
        </CardContent>
      </Card>
    </>
  );
}
