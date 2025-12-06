import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Zap, TrendingUp, Rocket, Trophy, CheckCircle, Users, Lock } from "lucide-react";
import { useWallet } from "@/lib/use-wallet";

export default function Home() {
  const { isConnected, balance, usdc, weusd } = useWallet();

  if (isConnected) {
    return (
      <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
        {/* Animated Background */}
        <div className="fixed inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        <div className="container px-4 py-8 max-w-6xl mx-auto">
          {/* Welcome Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <motion.div
                animate={{
                  x: [0, 100, 150, 100, 0, -100, -150, -100, 0],
                  y: [100, 50, -100, -50, 0, -50, -100, 50, 100],
                  rotate: [0, 45, 90, 45, 0, -45, -90, -45, 0],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="inline-flex"
              >
                <Rocket className="w-6 h-6 text-primary" />
              </motion.div>
              <span className="px-3 py-1 bg-gradient-to-r from-primary/20 to-cyan-500/20 border border-primary/30 rounded-full text-sm font-semibold text-primary">
                Welcome to All-Work DeFi
              </span>
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent leading-tight">
              Your Decentralized Job Marketplace
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8 leading-relaxed">
              Connect your wallet, stake MOVE tokens, and unlock premium opportunities. Get paid instantly in USDC with escrow-backed security.
            </p>
          </motion.div>

          {/* Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {[
              {
                title: "Browse Jobs",
                desc: "Discover high-value opportunities from verified clients",
                icon: Zap,
                color: "from-cyan-500 to-blue-500",
                href: "/jobs"
              },
              {
                title: "Swap Tokens",
                desc: "Instantly swap MOVE, USDC, and WEUSD",
                icon: TrendingUp,
                color: "from-emerald-500 to-teal-500",
                href: "/swap"
              },
              {
                title: "Withdraw Funds",
                desc: "Cash out your earnings securely",
                icon: Rocket,
                color: "from-orange-500 to-pink-500",
                href: "/withdraw"
              }
            ].map((action, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Link href={action.href}>
                  <a className={`bg-gradient-to-br ${action.color} p-0.5 rounded-2xl block h-full hover:shadow-lg transition-shadow`}>
                    <div className="bg-background rounded-2xl p-8 h-full flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-6">
                          <div className="h-12 w-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center flex-shrink-0">
                            <action.icon className={`w-6 h-6 text-white`} />
                          </div>
                          <ArrowRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">{action.title}</h3>
                        <p className="text-sm text-muted-foreground">{action.desc}</p>
                      </div>
                      <div className={`mt-6 text-xs font-semibold text-transparent bg-gradient-to-r ${action.color} bg-clip-text`}>
                        Explore →
                      </div>
                    </div>
                  </a>
                </Link>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    );
  }

  // Landing Page for Non-Connected Users
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 py-20 md:py-32">
        {/* Background Decorative Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
          <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
          <div className="absolute top-1/2 left-1/3 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
        </div>

        <div className="container px-4 md:px-6 max-w-4xl mx-auto relative z-10">
          <div className="flex flex-col items-center space-y-10">
            {/* Animated App Name Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, type: "spring", stiffness: 100 }}
              className="flex flex-col items-center gap-4"
            >
              {/* Glowing orb effect behind name */}
              <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 w-40 h-40 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-full blur-3xl opacity-30 animate-pulse" />
              
              {/* Main App Name */}
              <div className="relative flex items-center justify-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="flex-shrink-0"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                </motion.div>
                
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black bg-gradient-to-r from-blue-700 via-purple-700 to-pink-700 bg-clip-text text-transparent tracking-tighter">
                  All-Work DeFi
                </h1>
              </div>

              {/* Testnet Badge */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700"
              >
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                Live on Movement Bardock Testnet
              </motion.div>
            </motion.div>

            {/* Tagline & Description */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-5 text-center"
            >
              <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
                The Decentralized Tech Job Marketplace
              </p>
              
              <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed font-light">
                Stake MOVE tokens, accept gigs, and get paid instantly with escrow-backed security. No intermediaries, full transparency, crypto-native rewards.
              </p>
            </motion.div>

            {/* Primary CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex gap-4 w-full max-w-2xl"
            >
              <Link href="/wallet-selector" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:shadow-xl hover:shadow-blue-500/30 text-white text-lg h-14 rounded-xl font-semibold transition-all">
                  Get Started Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-8 pt-8 border-t border-gray-300"
            >
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-600" />
                <span className="text-sm text-gray-700 font-medium">Escrow Protected</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span className="text-sm text-gray-700 font-medium">Verified Workers</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                <span className="text-sm text-gray-700 font-medium">500+ Members</span>
              </div>
            </motion.div>

            {/* About Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-12 pt-12 border-t border-gray-300 max-w-3xl"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">About All-Work DeFi</h2>
              <p className="text-lg text-gray-700 leading-relaxed mb-6">
                All-Work DeFi is a revolutionary decentralized job marketplace built on the Movement Network. It combines the power of blockchain technology with real-world job opportunities, eliminating intermediaries and creating direct connections between buyers and sellers of services.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-100">
                  <h3 className="font-bold text-gray-900 mb-2">🔐 Trustless & Secure</h3>
                  <p className="text-sm text-gray-700">Smart contract escrow ensures funds are protected until job completion</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                  <h3 className="font-bold text-gray-900 mb-2">⚡ Instant Payments</h3>
                  <p className="text-sm text-gray-700">Get paid immediately in USDC, MOVE, or WEUSD with no delays</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-5 border border-orange-100">
                  <h3 className="font-bold text-gray-900 mb-2">📈 Stake & Earn</h3>
                  <p className="text-sm text-gray-700">Stake MOVE tokens to build credibility and unlock premium opportunities</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 md:py-32 bg-white">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Get started in 4 simple steps</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "1",
                title: "Connect Wallet",
                desc: "Link your Privy or external wallet (Razor, Nightly, OKX)"
              },
              {
                step: "2",
                title: "Choose Your Role",
                desc: "Select whether you want to find services or offer them"
              },
              {
                step: "3",
                title: "Stake Tokens",
                desc: "Stake 500+ MOVE to unlock premium opportunities"
              },
              {
                step: "4",
                title: "Start Earning",
                desc: "Browse jobs and get paid instantly in USDC"
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-2xl mb-6 mx-auto">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Why All-Work DeFi?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Built for trust, security, and instant payouts</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Trustless Escrow",
                desc: "Funds locked in smart contracts until job completion. No disputes, no middlemen.",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: Trophy,
                title: "Stake-Based Credibility",
                desc: "Prove your reliability by staking tokens. Bad actors get slashed, quality guaranteed.",
                color: "from-purple-500 to-pink-500"
              },
              {
                icon: Rocket,
                title: "Instant Payments",
                desc: "Get paid immediately in USDC. No invoices. No delays. No bank holds.",
                color: "from-orange-500 to-red-500"
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-r ${feature.color} mb-6`}>
                  <feature.icon className="w-7 h-7 text-white flex-shrink-0" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl" />
        </div>

        <div className="container px-4 md:px-6 max-w-3xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <h2 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Join thousands of professionals earning premium rates on the first decentralized job marketplace.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/wallet-selector">
                <Button className="bg-white text-purple-600 hover:bg-gray-100 text-lg h-14 px-10 font-semibold rounded-xl transition-all">
                  Start Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/jobs">
                <Button variant="outline" className="border-2 border-white text-white hover:bg-white/10 text-lg h-14 px-10 font-semibold rounded-xl transition-all">
                  Explore Jobs
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-12 bg-gray-900 text-white text-center">
        <p className="text-sm opacity-75">
          All-Work DeFi • Decentralized Job Marketplace • Powered by Movement Network
        </p>
      </section>
    </div>
  );
}
