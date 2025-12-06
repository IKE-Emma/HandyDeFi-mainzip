import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Briefcase, TrendingUp, Star, Zap, MessageCircle, Settings } from "lucide-react";

export default function SellerDashboard() {
  const stats = [
    { label: "Jobs Completed", value: "24", icon: Briefcase, color: "from-blue-500 to-cyan-500" },
    { label: "Total Earned", value: "1,850 MOVE", icon: TrendingUp, color: "from-green-500 to-emerald-500" },
    { label: "Rating", value: "4.9★", icon: Star, color: "from-yellow-500 to-orange-500" },
  ];

  const activeJobs = [
    {
      id: 1,
      title: "Build React Dashboard",
      client: "TechStartup Inc",
      budget: "500 USDC",
      deadline: "5 days",
      status: "In Progress",
    },
    {
      id: 2,
      title: "Smart Contract Audit",
      client: "DeFi Protocol",
      budget: "1000 MOVE",
      deadline: "3 days",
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
              <h1 className="text-4xl font-bold mb-2">Welcome Back, Seller! 🚀</h1>
              <p className="text-gray-600">Earn by completing jobs and building your reputation</p>
            </div>
            <Link href="/jobs">
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 h-12 px-6">
                <Zap className="mr-2 h-5 w-5" />
                Browse Jobs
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
                  <stat.icon className="w-8 h-8 text-gray-400" />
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

        {/* Staking Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-8 mb-8 text-white shadow-lg"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Your Reputation Stake</h3>
              <p className="text-white/80 mb-4">You have 500 MOVE staked to unlock premium jobs</p>
              <div className="flex gap-3">
                <span className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur-sm">Stake: 500 MOVE</span>
                <span className="px-4 py-2 bg-white/20 rounded-lg backdrop-blur-sm">Status: Active ✓</span>
              </div>
            </div>
            <Link href="/profile">
              <Button className="bg-white text-purple-600 hover:bg-gray-100 border-0 h-12 px-6 mt-4 md:mt-0">
                Manage Stake
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Active Jobs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <h2 className="text-2xl font-bold mb-6">Your Active Jobs</h2>
          <div className="space-y-4">
            {activeJobs.map((job) => (
              <div
                key={job.id}
                className="border border-gray-200 rounded-lg p-6 hover:border-purple-500 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-purple-600 transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-gray-500">Client: {job.client}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                    {job.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <span className="text-sm"><strong>Budget:</strong> {job.budget}</span>
                    <span className="text-sm"><strong>Deadline:</strong> {job.deadline}</span>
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
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-blue-500">
            <h3 className="font-bold mb-2">🎯 Browse Jobs</h3>
            <p className="text-sm text-gray-600 mb-4">Find new opportunities that match your skills</p>
            <Link href="/jobs">
              <Button variant="outline" className="w-full">Browse</Button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-green-500">
            <h3 className="font-bold mb-2">📊 Earnings</h3>
            <p className="text-sm text-gray-600 mb-4">View your job history and earnings</p>
            <Link href="/history">
              <Button variant="outline" className="w-full">View History</Button>
            </Link>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-l-4 border-purple-500">
            <h3 className="font-bold mb-2">⚙️ Settings</h3>
            <p className="text-sm text-gray-600 mb-4">Update your profile and preferences</p>
            <Link href="/profile">
              <Button variant="outline" className="w-full">Go to Settings</Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
