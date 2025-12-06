import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Wallet, Zap, Moon, Coins } from "lucide-react";

const RazorIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <rect x="4" y="6" width="6" height="6" rx="1.5"/>
    <rect x="10" y="6" width="6" height="6" rx="1.5"/>
    <rect x="7" y="12" width="6" height="6" rx="1.5"/>
  </svg>
);

const NightlyIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm0 1.5c4.14 0 7.5 3.36 7.5 7.5S16.14 19.5 12 19.5 4.5 16.14 4.5 12 7.86 4.5 12 4.5zM8 8c1.1 0 2-0.9 2-2s-0.9-2-2-2-2 0.9-2 2 0.9 2 2 2zm3.5 2.5c0.83 0 1.5 0.67 1.5 1.5s-0.67 1.5-1.5 1.5-1.5-0.67-1.5-1.5 0.67-1.5 1.5-1.5zm4 4c1.1 0 2-0.9 2-2s-0.9-2-2-2-2 0.9-2 2 0.9 2 2 2z"/>
  </svg>
);

const OKXIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <rect x="4" y="4" width="4" height="4" rx="0.5"/>
    <rect x="10" y="4" width="4" height="4" rx="0.5"/>
    <rect x="4" y="10" width="4" height="4" rx="0.5"/>
    <rect x="10" y="10" width="4" height="4" rx="0.5"/>
  </svg>
);

const walletOptions = [
  {
    id: "privy",
    name: "Privy Embedded Wallet",
    description: "Easy signup with email. No seed phrase needed.",
    Icon: Wallet,
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "razor",
    name: "Razor Wallet",
    description: "Connect your Razor wallet for Movement Network",
    Icon: RazorIcon,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "nightly",
    name: "Nightly Wallet",
    description: "Secure wallet for Web3 applications",
    Icon: NightlyIcon,
    color: "from-indigo-500 to-purple-500",
  },
  {
    id: "okx",
    name: "OKX Wallet",
    description: "Connect your OKX wallet to get started",
    Icon: OKXIcon,
    color: "from-yellow-500 to-orange-500",
  },
];

export default function WalletSelector() {
  const [, setLocation] = useLocation();
  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  const handleContinue = () => {
    if (!selectedWallet) return;
    setLocation(`/get-started?wallet=${selectedWallet}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-6">
            <Wallet className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-bold">Get Started</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Choose your wallet and start earning
          </p>
        </motion.div>

        {/* Wallet Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {walletOptions.map((wallet, index) => {
            const IconComponent = wallet.Icon;
            return (
              <motion.button
                key={wallet.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedWallet(wallet.id)}
                whileHover={{ scale: 1.02 }}
                className={`p-6 rounded-2xl border-2 transition-all text-left ${
                  selectedWallet === wallet.id
                    ? `border-blue-500 bg-blue-50 shadow-lg`
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${wallet.color} bg-opacity-10`}>
                      <IconComponent className="w-8 h-8 text-gray-700" />
                    </div>
                    {selectedWallet === wallet.id && (
                      <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm">✓</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{wallet.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{wallet.description}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Continue Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-3"
        >
          <Button
            onClick={() => setLocation("/")}
            variant="outline"
            className="flex-1"
          >
            Back
          </Button>
          <Button
            onClick={handleContinue}
            disabled={!selectedWallet}
            className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 border-0 text-white"
          >
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 p-6 bg-white rounded-xl border border-gray-200"
        >
          <p className="text-sm text-gray-600">
            <strong>🔒 Privacy & Security:</strong> All wallet connections are secure and encrypted. Your private keys never leave your wallet.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
