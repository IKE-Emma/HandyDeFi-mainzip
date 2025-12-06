import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CalendarIcon, MapPinIcon, CheckCircleIcon, ChatBubbleLeftIcon } from "@heroicons/react/24/outline";
import { useWallet } from "@/lib/use-wallet";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useState } from "react";
import { Loader2, CheckCircle, ExternalLink } from "lucide-react";
import type { Transaction } from './TransactionConfirmation';

export type Job = {
  id: string;
  title: string;
  description: string;
  amount: number;
  location: string;
  date: string;
  status: "Open" | "In Progress" | "Completed";
  client: string;
};

export default function JobCard({ job }: { job: Job }) {
  const { isConnected, stakedBalance, address, pendingTransaction, setPendingTransaction, setTransactionCallback } = useWallet();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(job.status);

  const handleViewDetails = () => {
    setLocation(`/jobs/${job.id}`);
  };

  const handleMessage = () => {
    setLocation(`/chat?with=${job.client}`);
    toast({
      title: "Opening Chat",
      description: `Chat with ${job.client} about this job`,
    });
  };

  const handleAccept = async () => {
    // Check minimum stake requirement
    if (stakedBalance < 500) {
      toast({
        title: "Insufficient Stake",
        description: `You need at least 500 MOVE staked to accept jobs. Current stake: ${stakedBalance} MOVE`,
        variant: "destructive",
      });
      return;
    }

    // Show transaction confirmation
    const tx: Transaction = {
      type: 'accept_job',
      from: address || 'Unknown',
      fromAmount: job.amount,
      fromToken: 'USDC',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.05,
      jobId: job.id,
      jobTitle: job.title,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };

    if (setPendingTransaction && setTransactionCallback) {
      setPendingTransaction(tx);
      setTransactionCallback(() => async () => {
        try {
          setIsLoading(true);
          await new Promise(resolve => setTimeout(resolve, 1000));
          setCurrentStatus("In Progress");
          setPendingTransaction(null);
          setTimeout(() => {
            toast({
              title: "Job Accepted",
              description: "You have successfully accepted this job. Contact the client to proceed.",
            });
          }, 0);
        } finally {
          setIsLoading(false);
        }
      });
    }
  };

  const handleComplete = async () => {
    // Show transaction confirmation
    const tx: Transaction = {
      type: 'complete_job',
      from: address || 'Unknown',
      fromAmount: job.amount,
      fromToken: 'USDC',
      timestamp: new Date().toISOString(),
      network: 'Movement Network Bardock',
      gasFee: 0.05,
      jobId: job.id,
      jobTitle: job.title,
      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
    };

    if (setPendingTransaction && setTransactionCallback) {
      setPendingTransaction(tx);
      setTransactionCallback(() => async () => {
        try {
          setIsLoading(true);
          await new Promise(resolve => setTimeout(resolve, 1500));
          setCurrentStatus("Completed");
          setPendingTransaction(null);
          setTimeout(() => {
            toast({
              title: "Job Completed",
              description: "Work verification submitted. Funds will be released shortly.",
            });
          }, 0);
        } finally {
          setIsLoading(false);
        }
      });
    }
  };

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/30 flex flex-col h-full">
      <div className="cursor-pointer" onClick={handleViewDetails} data-testid={`card-job-${job.id}`}>
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="outline" className={
              currentStatus === "Open" 
                ? "bg-green-500/10 text-green-600 border-green-500/20" 
                : currentStatus === "In Progress"
                ? "bg-black/10 text-black border-black/20"
                : "bg-muted text-muted-foreground"
            }>
              {currentStatus}
            </Badge>
            <span className="text-lg font-bold font-mono text-primary flex items-center">
              {job.amount} <span className="text-xs ml-1 text-muted-foreground">USDC</span>
            </span>
          </div>
          <h3 className="font-display text-xl font-semibold group-hover:text-primary transition-colors line-clamp-1">
            {job.title}
          </h3>
        </CardHeader>
        <CardContent className="pb-3 flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
            {job.description}
          </p>
          
          <div className="flex flex-col gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPinIcon className="h-4 w-4" />
              {job.location}
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              {job.date}
            </div>
          </div>
        </CardContent>
      </div>
      <CardFooter className="pt-3 border-t bg-muted/20 flex justify-between items-center mt-auto">
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${job.client}`} />
            <AvatarFallback>{job.client.slice(0,2)}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground font-mono">
            {job.client.slice(0,6)}...{job.client.slice(-4)}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            size="sm" 
            variant="ghost"
            onClick={handleViewDetails}
            className="h-8 hover:bg-primary/10"
            data-testid={`button-view-details-${job.id}`}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>

          <Button 
            size="sm" 
            variant="ghost"
            onClick={handleMessage}
            className="h-8 hover:bg-primary/10"
            data-testid="button-message-job"
          >
            <ChatBubbleLeftIcon className="h-4 w-4" />
          </Button>

          {currentStatus === "Open" && (
            <Button 
              size="sm" 
              onClick={handleAccept}
              disabled={!isConnected || isLoading}
              className="h-8 bg-primary hover:bg-primary/90"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Accept Job"}
            </Button>
          )}

          {currentStatus === "In Progress" && (
            <Button 
              size="sm" 
              onClick={handleComplete}
              disabled={!isConnected || isLoading}
              className="h-8 bg-black hover:bg-black/90 text-white"
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Mark Complete"}
            </Button>
          )}

          {currentStatus === "Completed" && (
            <div className="flex items-center text-green-600 text-sm font-medium">
              <CheckCircle className="h-4 w-4 mr-1" />
              Paid
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
