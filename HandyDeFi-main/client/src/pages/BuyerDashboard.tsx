import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { PlusCircle, TrendingUp, Users, Clock, DollarSign } from "lucide-react";

export default function BuyerDashboard() {
  const stats = [
    { label: "Active Jobs", value: "3", icon: Clock, color: "from-blue-500 to-cyan-500" },
    { label: "Total Spent", value: "$2,450", icon: DollarSign, color: "from-green-500 to-emerald-500" },
    { label: "Workers Hired", value: "12", icon: Users, color: "from-purple-500 to-pink-500" },
  ];

  const activeJobs = [
    {
      id: 1,
      title: "Build a React Dashboard",
      budget: "250 USDC",
      applicants: 5,
      posted: "2 days ago",
      status: "In Progress",
    },
    {
      id: 2,
      title: "Mobile App Development",
      budget: "1500 MOVE",
      applicants: 8,
      posted: "5 days ago",
      status: "In Progress",
    },
    {
      id: 3,
      title: "API Integration",
      budget: "500 WEUSD",
      applicants: 3,
      posted: "1 day ago",
      status: "In Progress",
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="container max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Welcome Back, Buyer! 👋</h1>
              <p className="text-gray-600">Manage your jobs and hire talented workers</p>
            </div>
            <Link href="/jobs/create">
              <Button 
                className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0 h-12 px-6"
                data-testid="button-post-job"
              >
                <PlusCircle className="mr-2 h-5 w-5" />
                Post a Job
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`bg-gradient-to-br ${stat.color} p-0.5 rounded-2xl`}
            >
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <stat.icon className="w-8 h-8 text-gray-400 flex-shrink-0" />
                  <span className={`text-sm font-semibold text-transparent bg-gradient-to-r ${stat.color} bg-clip-text`}>
                    ↑
                  </span>
                </div>
                <p className="text-3xl font-bold mb-1">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Active Jobs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <h2 className="text-2xl font-bold mb-6">Your Active Jobs</h2>
          <div className="space-y-4">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="border border-gray-200 rounded-lg p-6 hover:border-blue-500 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-gray-500">Posted {job.posted}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                    {job.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-4">Lorem ipsum dolor sit amet, consectetur adipiscing elit...</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <span className="text-sm"><strong>Budget:</strong> {job.budget}</span>
                    <span className="text-sm"><strong>Applicants:</strong> {job.applicants}</span>
                  </div>
                  <Button variant="outline" size="sm">View Details</Button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
            <h3 className="font-bold mb-2">📋 Browse Talent</h3>
            <p className="text-sm text-gray-600 mb-4">Find workers for your projects</p>
            <Link href="/jobs">
              <Button variant="outline" className="w-full">Browse</Button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
            <h3 className="font-bold mb-2">💱 Swap Tokens</h3>
            <p className="text-sm text-gray-600 mb-4">Exchange MOVE, USDC, WEUSD</p>
            <Link href="/swap">
              <Button variant="outline" className="w-full">Swap Now</Button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
            <h3 className="font-bold mb-2">⭐ My Ratings</h3>
            <p className="text-sm text-gray-600 mb-4">See what workers think</p>
            <Link href="/profile">
              <Button variant="outline" className="w-full">View Profile</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
