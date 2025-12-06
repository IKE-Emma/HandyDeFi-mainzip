import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, AlertCircle, CheckCircle, Loader, ExternalLink } from "lucide-react";
import { Link, useRoute } from "wouter";
import { useState, useEffect } from "react";
import { useWallet } from "@/lib/use-wallet";
import { openExplorer } from "@/lib/explorer";

interface Stake {
  id: string;
  handymanId: string;
  amount: string;
  status: string;
  createdAt: Date;
}

export default function Unstake() {
  const { address, isConnected } = useWallet();
  const [, params] = useRoute("/unstake");
  const [stakes, setStakes] = useState<Stake[]>([]);
  const [loading, setLoading] = useState(true);
  const [unstaking, setUnstaking] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [percentages, setPercentages] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    if (!isConnected || !address) {
      return;
    }
    fetchStakes();
  }, [address, isConnected]);

  const fetchStakes = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/stakes/${address}`);
      if (res.ok) {
        const data = await res.json();
        setStakes(data);
      }
    } catch (error) {
      console.error('Failed to fetch stakes:', error);
      setMessage({ type: 'error', text: 'Failed to load your stakes' });
    } finally {
      setLoading(false);
    }
  };

  const handleUnstake = async (stakeId: string) => {
    if (!address) return;
    
    const percentage = percentages[stakeId] || 100;
    
    try {
      setUnstaking(stakeId);
      const res = await fetch(`/api/stakes/unstake/${stakeId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handymanId: address, percentage })
      });

      if (res.ok) {
        const unstakeAmount = percentage === 100 ? 'All' : `${percentage}%`;
        setMessage({ type: 'success', text: `${unstakeAmount} of your stake unstaked successfully! Your tokens are now available.` });
        await new Promise(resolve => setTimeout(resolve, 1500));
        setPercentages({});
        fetchStakes();
        setMessage(null);
      } else {
        setMessage({ type: 'error', text: 'Failed to unstake. Please try again.' });
      }
    } catch (error) {
      console.error('Unstake error:', error);
      setMessage({ type: 'error', text: 'Error unstaking tokens. Please try again.' });
    } finally {
      setUnstaking(null);
    }
  };

  if (!isConnected) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="text-center">
          <p className="text-lg text-gray-600 mb-4">Please connect your wallet to unstake tokens</p>
          <Link href="/">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalStaked = stakes.reduce((sum, stake) => sum + parseFloat(stake.amount), 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="container max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/">
            <Button variant="ghost" className="mb-6 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">Unstake Your Tokens</h1>
          <p className="text-xl text-gray-600">Withdraw your MOVE tokens easily and securely</p>
        </motion.div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-gray-500 mb-1">Total Staked</h3>
            <p className="text-3xl font-bold text-blue-600" data-testid="text-total-staked">{totalStaked.toFixed(2)} MOVE</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-gray-500 mb-1">Active Stakes</h3>
            <p className="text-3xl font-bold text-purple-600" data-testid="text-active-stakes">{stakes.filter(s => s.status === 'active').length}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-sm flex flex-col justify-between"
          >
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-1">Network</h3>
              <p className="text-lg font-bold text-cyan-600">Bardock Testnet</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => openExplorer("address", address || "")}
              className="mt-2 text-cyan-600 hover:text-cyan-700 hover:bg-cyan-50 gap-2 w-full justify-center"
            >
              <ExternalLink className="w-4 h-4" />
              View on Explorer
            </Button>
          </motion.div>
        </div>

        {/* Message Alert */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-2xl flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-emerald-50 border-2 border-emerald-200 text-emerald-700'
                : 'bg-red-50 border-2 border-red-200 text-red-700'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span className="font-semibold">{message.text}</span>
          </motion.div>
        )}

        {/* Stakes List */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : stakes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-2xl p-12 text-center shadow-sm"
          >
            <p className="text-lg text-gray-600 mb-4">You have no active stakes to unstake</p>
            <Link href="/jobs">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Browse Jobs</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {stakes.map((stake, i) => (
              <motion.div
                key={stake.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="p-6 flex flex-col gap-6 hover:shadow-md transition-shadow" data-testid={`card-stake-${stake.id}`}>
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">Stake Amount</h3>
                      {stake.status === 'active' && (
                        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-2xl font-bold text-blue-600 mb-3" data-testid={`text-amount-${stake.id}`}>{parseFloat(stake.amount).toFixed(2)} MOVE</p>
                    <p className="text-sm text-gray-500" data-testid={`text-date-${stake.id}`}>
                      Staked on {new Date(stake.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {stake.status === 'active' && (
                    <div className="bg-slate-50 rounded-lg p-4">
                      <label className="text-sm font-semibold text-gray-700 block mb-3">
                        Unstake Percentage: <span className="text-purple-600">{percentages[stake.id] || 100}%</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="100"
                        value={percentages[stake.id] || 100}
                        onChange={(e) => setPercentages({ ...percentages, [stake.id]: parseInt(e.target.value) })}
                        className="w-full h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                        data-testid={`input-percentage-${stake.id}`}
                      />
                      <p className="text-xs text-gray-600 mt-2">
                        You will unstake: <span className="font-semibold text-blue-600">{(parseFloat(stake.amount) * ((percentages[stake.id] || 100) / 100)).toFixed(2)} MOVE</span>
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={() => handleUnstake(stake.id)}
                    disabled={unstaking === stake.id || stake.status !== 'active'}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    data-testid={`button-unstake-${stake.id}`}
                  >
                    {unstaking === stake.id ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin inline" />
                        Processing...
                      </>
                    ) : (
                      'Unstake Now'
                    )}
                  </Button>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 bg-blue-50 rounded-2xl p-8 border-2 border-blue-200"
        >
          <h3 className="text-lg font-bold text-blue-900 mb-4">How Unstaking Works</h3>
          <ul className="space-y-3 text-blue-800">
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">1.</span>
              <span>Click "Unstake Now" to withdraw your staked MOVE tokens</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">2.</span>
              <span>Your tokens are immediately released and available in your wallet</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">3.</span>
              <span>Your credibility score may be affected by unstaking</span>
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-blue-600 flex-shrink-0">4.</span>
              <span>You can re-stake anytime to regain premium access</span>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
}
