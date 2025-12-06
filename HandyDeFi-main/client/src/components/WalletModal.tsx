import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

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

const PrivyIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
  </svg>
);

interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const [, setLocation] = useLocation();

  const wallets = [
    { id: "privy", name: "Privy", Icon: PrivyIcon, color: "from-blue-500 to-cyan-500" },
    { id: "razor", name: "Razor", Icon: RazorIcon, color: "from-purple-500 to-pink-500" },
    { id: "nightly", name: "Nightly", Icon: NightlyIcon, color: "from-indigo-500 to-purple-500" },
    { id: "okx", name: "OKX", Icon: OKXIcon, color: "from-yellow-500 to-orange-500" },
  ];

  const handleSelectWallet = (walletId: string) => {
    onClose();
    setLocation(`/get-started?wallet=${walletId}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Sign In</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <p className="text-gray-600 mb-6">Select your wallet to sign in:</p>

        <div className="grid grid-cols-2 gap-3">
          {wallets.map((wallet) => {
            const IconComponent = wallet.Icon;
            return (
              <motion.button
                key={wallet.id}
                onClick={() => handleSelectWallet(wallet.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 transition-all flex flex-col items-center gap-2 group bg-white hover:bg-blue-50`}
              >
                <div className={`p-3 rounded-lg bg-gradient-to-br ${wallet.color} bg-opacity-10`}>
                  <IconComponent className="w-6 h-6 text-gray-700 group-hover:text-blue-600" />
                </div>
                <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-600">
                  {wallet.name}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full"
          >
            Cancel
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
