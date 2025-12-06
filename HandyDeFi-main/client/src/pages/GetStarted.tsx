import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { usePrivyWallet } from "@/lib/privy-wallet";
import { ArrowRight, ArrowLeft, Check, Mail, LogIn, Loader2, Wallet } from "lucide-react";

type GetStartedStep = "user_role" | "role" | "intention" | "categories" | "login" | "complete";

const primaryUseOptions = [
  {
    id: "main_job",
    title: "My primary job or business",
    desc: "A project for the company you work for or your own business.",
    icon: "📋",
  },
  {
    id: "side_project",
    title: "A side project or business",
    desc: "Anything you're working on apart from your main job, like a side hustle.",
    icon: "🎯",
  },
  {
    id: "personal",
    title: "Personal use",
    desc: "Services that are for your own growth or enjoyment, outside of work.",
    icon: "☕",
  },
];

const lookingForOptions = [
  {
    id: "start_project",
    title: "To start a project",
    desc: "Something that will require multiple services.",
    icon: "⭐",
  },
  {
    id: "specific_service",
    title: "A specific service",
    desc: "Looking to get a single task done.",
    icon: "✓",
  },
  {
    id: "exploring",
    title: "Just exploring",
    desc: "Looking to browse or find inspiration.",
    icon: "👀",
  },
];

const categoryOptions = [
  { id: "web_dev", label: "Web Development", icon: "💻" },
  { id: "mobile_dev", label: "Mobile Development", icon: "📱" },
  { id: "smart_contracts", label: "Smart Contracts", icon: "⚙️" },
  { id: "design", label: "Design", icon: "🎨" },
  { id: "content", label: "Content Writing", icon: "✍️" },
  { id: "marketing", label: "Digital Marketing", icon: "📢" },
  { id: "data_analysis", label: "Data Analysis", icon: "📊" },
  { id: "consulting", label: "Consulting", icon: "💼" },
  { id: "music_audio", label: "Music & Audio", icon: "🎵" },
  { id: "video_editing", label: "Video Editing", icon: "🎬" },
  { id: "translation", label: "Translation", icon: "🌍" },
  { id: "other", label: "Other", icon: "➕" },
];

export default function GetStarted() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { loginWithEmail, isLoading } = usePrivyWallet();
  
  const [walletType, setWalletType] = useState<string>("privy");
  const [step, setStep] = useState<GetStartedStep>("user_role");
  const [userRole, setUserRole] = useState<"buyer" | "seller" | null>(null);
  const [primaryUse, setPrimaryUse] = useState<string[]>([]);
  const [lookingFor, setLookingFor] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wallet = params.get("wallet");
    if (wallet) {
      setWalletType(wallet);
    }
  }, []);

  const toggleSelection = (value: string, state: string[], setState: (s: string[]) => void) => {
    setState(
      state.includes(value) ? state.filter((s) => s !== value) : [...state, value]
    );
  };

  const handleContinue = () => {
    if (step === "user_role" && !userRole) {
      toast({
        title: "Select an option",
        description: "Please select either 'Find a Service' or 'Selling services'",
        variant: "destructive",
      });
      return;
    }
    if (step === "role" && primaryUse.length === 0) {
      toast({
        title: "Select an option",
        description: "Please select at least one option to continue",
        variant: "destructive",
      });
      return;
    }
    if (step === "intention" && lookingFor.length === 0) {
      toast({
        title: "Select an option",
        description: "Please select at least one option to continue",
        variant: "destructive",
      });
      return;
    }

    if (step === "categories") {
      setStep("login");
      return;
    }

    if (step === "user_role") setStep("role");
    else if (step === "role") setStep("intention");
    else if (step === "intention") setStep("categories");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    await loginWithEmail(email);
    
    // Save onboarding data with user role
    try {
      await fetch("/api/user/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          userRole,
          primaryUse: primaryUse[0],
          lookingFor: lookingFor[0],
          categories,
        }),
      });
    } catch (error) {
      console.error("Failed to save onboarding:", error);
    }

    setStep("complete");
    const route = userRole === "buyer" ? "/buyer-dashboard" : "/seller-dashboard";
    setTimeout(() => setLocation(route), 2000);
  };

  const handleBack = () => {
    if (step === "login") setStep("categories");
    else if (step === "categories") setStep("intention");
    else if (step === "intention") setStep("role");
    else if (step === "role") setStep("user_role");
    else if (step === "user_role") setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Progress Bar */}
        {step !== "complete" && (
          <div className="mb-8">
            <div className="flex justify-between mb-3">
              <span className="text-sm font-semibold text-gray-600">
                {step === "login"
                  ? "Step 5 of 5"
                  : step === "user_role"
                  ? "Step 1 of 5"
                  : step === "role"
                  ? "Step 2 of 5"
                  : step === "intention"
                  ? "Step 3 of 5"
                  : "Step 4 of 5"}
              </span>
              <button
                onClick={handleBack}
                className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                Go back
              </button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={false}
                animate={{
                  width:
                    step === "user_role"
                      ? "20%"
                      : step === "role"
                      ? "40%"
                      : step === "intention"
                      ? "60%"
                      : step === "categories"
                      ? "80%"
                      : "100%",
                }}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full transition-all"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          {step === "user_role" && (
            <motion.div
              key="user_role"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-3">What brings you here?</h1>
                <p className="text-gray-600">Choose your role to get started</p>
              </div>

              <div className="space-y-4">
                <motion.button
                  onClick={() => setUserRole("buyer")}
                  whileHover={{ scale: 1.02 }}
                  className={`w-full p-8 rounded-2xl border-2 transition-all text-left ${
                    userRole === "buyer"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-4xl">🔍</span>
                    <div className="flex-1">
                      <h3 className="font-bold text-xl">Find a Service</h3>
                      <p className="text-gray-600">I'm looking for talented people to work with</p>
                    </div>
                    {userRole === "buyer" && (
                      <Check className="w-6 h-6 text-blue-500 flex-shrink-0 mt-2" />
                    )}
                  </div>
                </motion.button>

                <motion.button
                  onClick={() => setUserRole("seller")}
                  whileHover={{ scale: 1.02 }}
                  className={`w-full p-8 rounded-2xl border-2 transition-all text-left ${
                    userRole === "seller"
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-4xl">✏️</span>
                    <div className="flex-1">
                      <h3 className="font-bold text-xl">Selling services</h3>
                      <p className="text-gray-600">I'd like to offer my services</p>
                    </div>
                    {userRole === "seller" && (
                      <Check className="w-6 h-6 text-blue-500 flex-shrink-0 mt-2" />
                    )}
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {step === "role" && (
            <motion.div
              key="role"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-3">What's your primary use?</h1>
                <p className="text-gray-600">Select all that apply</p>
              </div>

              <div className="space-y-3">
                {primaryUseOptions.map((option) => (
                  <motion.button
                    key={option.id}
                    onClick={() =>
                      toggleSelection(option.id, primaryUse, setPrimaryUse)
                    }
                    whileHover={{ scale: 1.02 }}
                    className={`w-full p-6 rounded-2xl border-2 transition-all text-left ${
                      primaryUse.includes(option.id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">{option.icon}</span>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{option.title}</h3>
                        <p className="text-sm text-gray-600">{option.desc}</p>
                      </div>
                      {primaryUse.includes(option.id) && (
                        <Check className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "intention" && (
            <motion.div
              key="intention"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold mb-3">What are you looking for today?</h1>
                <p className="text-gray-600">Select all that apply</p>
              </div>

              <div className="space-y-3">
                {lookingForOptions.map((option) => (
                  <motion.button
                    key={option.id}
                    onClick={() =>
                      toggleSelection(option.id, lookingFor, setLookingFor)
                    }
                    whileHover={{ scale: 1.02 }}
                    className={`w-full p-6 rounded-2xl border-2 transition-all text-left ${
                      lookingFor.includes(option.id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="text-3xl">{option.icon}</span>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{option.title}</h3>
                        <p className="text-sm text-gray-600">{option.desc}</p>
                      </div>
                      {lookingFor.includes(option.id) && (
                        <Check className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "categories" && (
            <motion.div
              key="categories"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-3">
                  Choose categories that fit your needs
                </h1>
                <p className="text-gray-600">Select at least one</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {categoryOptions.map((category) => (
                  <motion.button
                    key={category.id}
                    onClick={() =>
                      toggleSelection(category.id, categories, setCategories)
                    }
                    whileHover={{ scale: 1.05 }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      categories.includes(category.id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="space-y-2">
                      <span className="text-2xl">{category.icon}</span>
                      <p className="text-sm font-medium">{category.label}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {step === "login" && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white rounded-2xl shadow-lg p-8 max-w-md mx-auto"
            >
              <div className="space-y-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mx-auto mb-4">
                    <Wallet className="h-6 w-6 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold">Ready to get started?</h2>
                  <p className="text-gray-600 mt-2">
                    {walletType === "privy" 
                      ? "Sign in with Privy to continue" 
                      : `Connect your ${walletType.charAt(0).toUpperCase() + walletType.slice(1)} wallet`}
                  </p>
                </div>

                {walletType === "privy" ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={isLoading}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-primary hover:bg-primary/90 font-semibold h-10"
                      disabled={!email || isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating Wallet...
                        </>
                      ) : (
                        <>
                          <LogIn className="mr-2 h-4 w-4" />
                          Sign In & Create Wallet
                        </>
                      )}
                    </Button>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-700">
                        <strong>Connect Wallet:</strong> Click the button below to connect your {walletType.charAt(0).toUpperCase() + walletType.slice(1)} wallet
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        toast({
                          title: "Coming Soon",
                          description: `${walletType.charAt(0).toUpperCase() + walletType.slice(1)} wallet integration coming soon!`,
                        });
                      }}
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold h-10"
                    >
                      <Wallet className="mr-2 h-4 w-4" />
                      Connect {walletType.charAt(0).toUpperCase() + walletType.slice(1)}
                    </Button>
                  </div>
                )}

                <p className="text-xs text-muted-foreground text-center">
                  {walletType === "privy" 
                    ? "By signing in, you agree to create an embedded wallet on Movement Network"
                    : "Your private keys remain secure in your wallet. We never access them."}
                </p>
              </div>
            </motion.div>
          )}

          {step === "complete" && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.6, repeat: 2 }}
                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center"
              >
                <Check className="w-10 h-10 text-green-600" />
              </motion.div>
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">All set! 🎉</h2>
                <p className="text-gray-600">
                  Your profile is ready. Redirecting to the marketplace...
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Buttons */}
        {step !== "complete" && (
          <div className="flex gap-3 mt-8">
            <Button
              onClick={handleBack}
              variant="outline"
              className="flex-1"
              disabled={isLoading}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            {step !== "login" && (
              <Button
                onClick={handleContinue}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 border-0"
              >
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
