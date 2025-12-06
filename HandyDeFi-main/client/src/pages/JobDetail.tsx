import { useRoute, useLocation } from "wouter";
import { ArrowLeft, Mail, Phone, MapPin, DollarSign, Calendar, User, Briefcase, Hash, CheckCircle, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import MapModal from "@/components/MapModal";
import JobDocuments from "@/components/JobDocuments";
import { useWallet } from "@/lib/use-wallet";
import { AVAILABLE_JOBS } from "@/components/JobsList";

export default function JobDetail() {
  const [match, params] = useRoute("/jobs/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { stakedBalance, address, setPendingTransaction, setTransactionCallback } = useWallet();
  const [jobSaved, setJobSaved] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const ratingRef = useRef<HTMLDivElement>(null);

  if (!match) return null;

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await fetch(`/api/jobs/${params?.id}`);
        if (response.ok) {
          const data = await response.json();
          setJob(data);
        } else {
          const mockJob = AVAILABLE_JOBS.find(j => j.id === params?.id);
          setJob(mockJob);
        }
      } catch (error) {
        const mockJob = AVAILABLE_JOBS.find(j => j.id === params?.id);
        setJob(mockJob);
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [params?.id]);
  
  // Check if job was accepted
  const isJobAccepted = useMemo(() => {
    if (!params?.id) return false;
    const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
    return acceptedJobs.includes(params.id);
  }, [params?.id, refresh]);
  
  // Check if job was marked as complete
  const isJobComplete = useMemo(() => {
    if (!params?.id) return false;
    const completedJobs = JSON.parse(localStorage.getItem('completedJobs') || '[]');
    return completedJobs.includes(params.id);
  }, [params?.id, refresh]);
  
  // Check if job was marked as paid
  const isJobPaid = useMemo(() => {
    if (!params?.id) return false;
    const paidJobs = JSON.parse(localStorage.getItem('paidJobs') || '[]');
    return paidJobs.includes(params.id);
  }, [params?.id, refresh]);

  if (!job) {
    return (
      <div className="container px-4 py-8 max-w-2xl mx-auto">
        <Button variant="ghost" onClick={() => setLocation("/jobs")} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Button>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Job not found</p>
        </div>
      </div>
    );
  }

  const statusColor = {
    "Open": "bg-green-100 text-green-800",
    "In Progress": "bg-blue-100 text-blue-800",
    "Completed": "bg-gray-100 text-gray-800",
    "Accepted": "bg-purple-100 text-purple-800"
  };
  
  // Determine display status
  const displayStatus = isJobAccepted ? "Accepted" : job?.status || "Open";

  return (
    <div className="container px-4 py-6 md:py-8 max-w-3xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation("/jobs")} className="mb-4 md:mb-6 h-10">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Jobs
      </Button>

      <Card className="border-border/50 shadow-lg">
        <CardHeader className="pb-3 md:pb-4 px-4 md:px-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl md:text-2xl mb-2">{job.title}</CardTitle>
              <Badge className={statusColor[displayStatus as keyof typeof statusColor] || "bg-gray-100"}>
                {displayStatus}
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-xl md:text-2xl font-bold text-green-600 flex items-center gap-1 justify-end">
                <DollarSign className="h-5 w-5 md:h-6 md:w-6" />
                {job.amount} <span className="text-sm font-normal text-muted-foreground">{job.currency || 'USDC'}</span>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">Payment</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
          {/* Description */}
          <div>
            <h3 className="font-semibold text-base md:text-lg mb-2">Job Description</h3>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{job.description}</p>
          </div>

          {/* Job Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
            <div className="flex items-start gap-3">
              <Hash className="h-5 w-5 text-purple-600 mt-0.5" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Job ID</p>
                <p className="font-mono font-medium text-base">{job.id}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin 
                className="h-5 w-5 text-blue-600 cursor-pointer hover:text-blue-800 transition-colors mt-0.5" 
                onClick={() => setMapOpen(true)}
                data-testid="button-map"
              />
              <div 
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setMapOpen(true)}
              >
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Location</p>
                <p className="font-medium">{job.location}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Posted</p>
                <p className="font-medium">{job.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Budget</p>
                <p className="font-mono font-semibold text-base">{job.amount} USDC</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Briefcase className="h-5 w-5 text-indigo-600" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
                <p className="font-medium">{job.status}</p>
              </div>
            </div>
          </div>

          {/* Client Information */}
          <div className="border-t border-border/50 pt-4 md:pt-6">
            <h3 className="font-semibold text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
              <User className="h-4 w-4 md:h-5 md:w-5" />
              Client Information
            </h3>
            
            <div className="space-y-2 md:space-y-3 bg-muted/30 p-3 md:p-4 rounded-lg">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Name</p>
                <p className="font-medium text-base md:text-lg">{job.clientName || job.client}</p>
              </div>

              <div className="flex items-start gap-2 md:gap-3">
                <Mail className="h-4 w-4 md:h-5 md:w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Email</p>
                  <a href={`mailto:${job.email}`} className="font-medium text-sm md:text-base text-primary hover:underline break-all" data-testid="link-email">
                    {job.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2 md:gap-3">
                <Phone className="h-4 w-4 md:h-5 md:w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Phone</p>
                  <a href={`tel:${job.phone}`} className="font-medium text-sm md:text-base text-primary hover:underline" data-testid="link-phone">
                    {job.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2 md:gap-3">
                <MapPin 
                  className="h-4 w-4 md:h-5 md:w-5 text-primary mt-0.5 cursor-pointer hover:text-primary/80 transition-colors flex-shrink-0" 
                  onClick={() => setMapOpen(true)}
                  data-testid="button-residence-map"
                />
                <div 
                  className="cursor-pointer hover:opacity-80 transition-opacity flex-1 min-w-0"
                  onClick={() => setMapOpen(true)}
                >
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Residence</p>
                  <p className="font-medium text-sm md:text-base">{job.residence}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isJobAccepted && (
            <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-4 md:pt-6">
              <Button 
                size="lg" 
                className="flex-1 h-10 md:h-11 bg-green-600 hover:bg-green-700"
                onClick={() => {
                  if (stakedBalance < 500) {
                    toast({
                      title: "Insufficient Stake",
                      description: `You need at least 500 MOVE staked to accept jobs. Current stake: ${stakedBalance} MOVE`,
                      variant: "destructive",
                    });
                    return;
                  }
                  
                  if (setPendingTransaction && setTransactionCallback && address) {
                    setPendingTransaction({
                      type: "applyJob",
                      description: `Apply for: ${job.title}`,
                      amount: job.amount,
                      txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
                    });
                    
                    setTransactionCallback(async () => {
                      try {
                        const response = await fetch(`/api/jobs/${job.id}/apply`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            jobId: job.id,
                            freelancerId: address,
                            coverLetter: `I am interested in this job and ready to get started.`,
                          }),
                        });
                        
                        if (response.ok) {
                          toast({
                            title: "Application Sent!",
                            description: `You've applied for "${job.title}". The client will review your application.`,
                          });
                          setRefresh(r => r + 1);
                        } else {
                          toast({
                            title: "Error",
                            description: "Failed to apply for job",
                            variant: "destructive",
                          });
                        }
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to apply for job",
                          variant: "destructive",
                        });
                      }
                    });
                  }
                }}
                data-testid="button-accept"
              >
                Apply Now
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="flex-1 h-10 md:h-11"
                onClick={() => {
                  setJobSaved(!jobSaved);
                  toast({
                    title: jobSaved ? "Removed from Saved" : "Saved for Later",
                    description: jobSaved 
                      ? "This job has been removed from your saved list."
                      : "This job has been saved to your profile.",
                  });
                }}
                data-testid="button-save"
              >
                {jobSaved ? "✓ Saved" : "Save for Later"}
              </Button>
            </div>
          )}
          
          {isJobAccepted && (
            <div className="flex flex-col sm:flex-row gap-2 md:gap-3 pt-4 md:pt-6">
              <div className="flex-1 bg-purple-100 text-purple-800 rounded-lg px-3 md:px-4 py-2 md:py-3 flex items-center justify-center gap-2 font-medium text-sm md:text-base">
                <CheckCircle className="h-4 w-4 md:h-5 md:w-5" />
                Job Accepted
              </div>
              <Button 
                size="lg" 
                className={`flex-1 h-10 md:h-11 ${isJobPaid ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                onClick={() => {
                  if (!isJobComplete) {
                    const completedJobs = JSON.parse(localStorage.getItem('completedJobs') || '[]');
                    if (!completedJobs.includes(params?.id)) {
                      completedJobs.push(params?.id);
                      localStorage.setItem('completedJobs', JSON.stringify(completedJobs));
                    }
                    toast({
                      title: "Job Completed!",
                      description: `You've marked "${job.title}" as complete. Awaiting payment confirmation.`,
                    });
                    setRefresh(r => r + 1);
                  } else {
                    const paidJobs = JSON.parse(localStorage.getItem('paidJobs') || '[]');
                    if (!paidJobs.includes(params?.id)) {
                      paidJobs.push(params?.id);
                      localStorage.setItem('paidJobs', JSON.stringify(paidJobs));
                    }
                    toast({
                      title: "Payment Received!",
                      description: `You've received payment for "${job.title}".`,
                    });
                    setRefresh(r => r + 1);
                    if (isJobComplete && !isJobPaid) {
                      setTimeout(() => setShowRating(true), 500);
                    }
                  }
                }}
                disabled={isJobPaid}
                data-testid="button-complete"
              >
                {isJobPaid ? "✓ Paid" : isJobComplete ? "Mark as Completed" : "Mark as Complete"}
              </Button>
            </div>
          )}

          {/* Rating Section - Shows after job is paid */}
          {isJobPaid && (
            <div ref={ratingRef} className="border-t border-border/50 pt-4 md:pt-6 mt-4 md:mt-6">
              <h3 className="font-semibold text-base md:text-lg mb-3 md:mb-4 flex items-center gap-2">
                <Star className="h-4 w-4 md:h-5 md:w-5" />
                Rate This Job
              </h3>
              <div className="flex gap-2 bg-muted/30 p-3 md:p-4 rounded-lg">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => {
                      setRating(star);
                      const ratings = JSON.parse(localStorage.getItem('jobRatings') || '{}');
                      if (params?.id) {
                        ratings[params.id] = star;
                        localStorage.setItem('jobRatings', JSON.stringify(ratings));
                      }
                      toast({
                        title: "Rating Submitted",
                        description: `You rated this job ${star} star${star > 1 ? 's' : ''}.`,
                      });
                    }}
                    className={`p-2 rounded transition-colors ${
                      rating >= star
                        ? 'text-yellow-400 bg-yellow-400/20'
                        : 'text-muted-foreground hover:text-yellow-400'
                    }`}
                    data-testid={`button-rate-${star}`}
                  >
                    <Star className="h-6 w-6 md:h-8 md:w-8 fill-current" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <MapModal 
        isOpen={mapOpen} 
        onClose={() => setMapOpen(false)}
        location={job.residence}
      />
    </div>
  );
}
