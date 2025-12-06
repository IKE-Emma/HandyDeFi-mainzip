import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, DollarSign, CheckCircle, Star } from "lucide-react";
import { AVAILABLE_JOBS } from "@/components/JobsList";

export default function JobHistory() {
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<"all" | "completed" | "paid">("all");

  const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
  const completedJobs = JSON.parse(localStorage.getItem('completedJobs') || '[]');
  const paidJobs = JSON.parse(localStorage.getItem('paidJobs') || '[]');
  const jobRatings = JSON.parse(localStorage.getItem('jobRatings') || '{}');

  const filteredJobs = useMemo(() => {
    return AVAILABLE_JOBS.filter(job => acceptedJobs.includes(job.id))
      .map(job => ({
        ...job,
        isCompleted: completedJobs.includes(job.id),
        isPaid: paidJobs.includes(job.id),
        rating: jobRatings[job.id] || 0,
      }))
      .filter(job => {
        if (filter === "completed") return job.isCompleted && !job.isPaid;
        if (filter === "paid") return job.isPaid;
        return true;
      });
  }, [filter]);

  const stats = useMemo(() => {
    const completed = completedJobs.length;
    const paid = paidJobs.length;
    const totalEarnings = AVAILABLE_JOBS.filter(job => paidJobs.includes(job.id))
      .reduce((sum, job) => sum + parseFloat(String(job.amount) || "0"), 0);

    return { completed, paid, totalEarnings: totalEarnings.toFixed(2) };
  }, []);

  return (
    <div className="container px-4 py-6 md:py-8 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => setLocation("/")} className="mb-4 md:mb-6 h-10">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 md:mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-muted-foreground">Jobs Completed</p>
                <p className="text-2xl md:text-3xl font-bold">{stats.completed}</p>
              </div>
              <CheckCircle className="h-8 w-8 md:h-10 md:w-10 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-muted-foreground">Jobs Paid</p>
                <p className="text-2xl md:text-3xl font-bold">{stats.paid}</p>
              </div>
              <DollarSign className="h-8 w-8 md:h-10 md:w-10 text-green-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm text-muted-foreground">Total Earnings</p>
                <p className="text-2xl md:text-3xl font-bold">${stats.totalEarnings}</p>
              </div>
              <DollarSign className="h-8 w-8 md:h-10 md:w-10 text-amber-600 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 md:mb-8">
        {(["all", "completed", "paid"] as const).map(f => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            onClick={() => setFilter(f)}
            className="capitalize h-9 md:h-10 text-sm md:text-base"
            data-testid={`button-filter-${f}`}
          >
            {f}
          </Button>
        ))}
      </div>

      {/* Job History List */}
      <div className="space-y-3 md:space-y-4">
        {filteredJobs.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8 md:py-12">
              <p className="text-muted-foreground">No jobs found</p>
            </CardContent>
          </Card>
        ) : (
          filteredJobs.map(job => (
            <Card
              key={job.id}
              className="hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setLocation(`/jobs/${job.id}`)}
              data-testid={`card-job-history-${job.id}`}
            >
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base md:text-lg mb-1">{job.title}</h3>
                    <p className="text-sm md:text-base text-muted-foreground mb-2">{job.id}</p>
                    <div className="flex flex-wrap gap-2">
                      {job.isPaid && <Badge className="bg-green-600">Paid</Badge>}
                      {job.isCompleted && !job.isPaid && <Badge className="bg-blue-600">Completed</Badge>}
                      {job.rating > 0 && (
                        <div className="flex items-center gap-1">
                          {Array.from({ length: job.rating }).map((_, i) => (
                            <Star key={i} className="h-3 w-3 md:h-4 md:w-4 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg md:text-xl font-bold text-green-600">${job.amount}</p>
                    <p className="text-xs md:text-sm text-muted-foreground">{job.location}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
