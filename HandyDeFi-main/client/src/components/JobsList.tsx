import { useEffect, useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { useLocation } from 'wouter';
import JobCard, { Job } from './JobCard';
import JobFilters from './JobFilters';
import { Skeleton } from '@/components/ui/skeleton';
import { Briefcase } from 'lucide-react';

// Shared tech jobs data used across the app with extended details
export const AVAILABLE_JOBS: (Job & { email?: string; phone?: string; clientName?: string; residence?: string })[] = [
  {
    id: "AWK-7F3B2A",
    title: "UI Designer Needed",
    description: "Looking for an experienced UI designer to create mockups and design system for our SaaS product. Must have Figma experience.",
    amount: 450,
    location: "Remote",
    date: "Today",
    status: "Open",
    client: "0xAb58...3912",
    clientName: "Alex Chen",
    email: "alex.chen@techstartup.com",
    phone: "+1 (415) 555-0123",
    residence: "San Francisco, CA"
  },
  {
    id: "AWK-M9K5X1",
    title: "React Developer - Web App",
    description: "Need a React developer to build a dashboard component library with TypeScript. 3-week project with milestone payments.",
    amount: 2500,
    location: "Remote",
    date: "Tomorrow",
    status: "Open",
    client: "0x71C...9A23",
    clientName: "Sarah Williams",
    email: "sarah.w@cloudservices.io",
    phone: "+1 (650) 555-0456",
    residence: "Palo Alto, CA"
  },
  {
    id: "AWK-R2T8Q4",
    title: "Full Stack Developer",
    description: "Seeking full stack developer for Node.js + React project. PostgreSQL backend optimization and API design required.",
    amount: 3200,
    location: "Remote",
    date: "Nov 28",
    status: "In Progress",
    client: "0x92B...4411",
    clientName: "James Rodriguez",
    email: "james.r@webplatform.dev",
    phone: "+1 (510) 555-0789",
    residence: "Oakland, CA"
  },
  {
    id: "AWK-C3L9P7",
    title: "Mobile App Developer (iOS)",
    description: "Urgent: iOS developer needed to fix critical bugs and implement payment integration using Swift. 2-3 days turnaround.",
    amount: 1800,
    location: "Remote",
    date: "Today",
    status: "Open",
    client: "0x44D...2288",
    clientName: "Maria Garcia",
    email: "maria.garcia@mobileapp.com",
    phone: "+1 (408) 555-1234",
    residence: "San Jose, CA"
  },
  {
    id: "AWK-N6S4W8",
    title: "DevOps Engineer",
    description: "Docker and Kubernetes expertise required. Setting up CI/CD pipeline for production deployment. AWS experience preferred.",
    amount: 2000,
    location: "Remote",
    date: "Yesterday",
    status: "Completed",
    client: "0x11A...8899",
    clientName: "David Kim",
    email: "david.kim@infratech.net",
    phone: "+1 (925) 555-5678",
    residence: "Fremont, CA"
  }
];

const MOCK_CONTRACT_JOBS = AVAILABLE_JOBS;

export default function JobsList() {
  const { isConnected } = useWallet();
  const [, setLocation] = useLocation();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      if (!isConnected) {
        setJobs([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      setJobs(MOCK_CONTRACT_JOBS);
      setLoading(false);
    };

    fetchJobs();
  }, [isConnected]);

  useEffect(() => {
    if (filter === 'All') {
      setFilteredJobs(jobs);
    } else {
      setFilteredJobs(jobs.filter(j => j.status === filter));
    }
  }, [filter, jobs]);

  if (!isConnected) {
    return (
      <div className="text-center py-12 bg-muted/30 rounded-xl border border-dashed border-border">
        <Briefcase className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
        <h3 className="text-lg font-medium">Connect Wallet to View Jobs</h3>
        <p className="text-muted-foreground">You need to be connected to the Movement Network to fetch jobs.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-3 border p-4 rounded-xl">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-16" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold font-display">Open Jobs on Chain</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            {filteredJobs.length} Active
          </span>
        </div>
        <JobFilters filter={filter} setFilter={setFilter} />
      </div>
      
      {filteredJobs.length === 0 ? (
        <div className="text-center py-12 border rounded-xl bg-muted/10">
          <p className="text-muted-foreground">No jobs found matching filter "{filter}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJobs.map(job => (
            <div 
              key={`${job.id}-${filter}`}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                setLocation(`/jobs/${job.id}`);
              }} 
              className="cursor-pointer transition-transform hover:scale-105"
              data-testid={`card-job-${job.id}`}
            >
              <JobCard job={job} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
