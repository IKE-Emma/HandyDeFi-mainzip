import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WalletProvider, useWallet } from "@/lib/use-wallet";
import { PrivyWalletProvider } from "@/lib/privy-wallet";
import { TransactionConfirmation } from "@/components/TransactionConfirmation";
import NotFound from "@/pages/not-found";
import Navbar from "@/components/Navbar";
import Home from "@/pages/Home";
import Jobs from "@/pages/Jobs";
import Profile from "@/pages/Profile";
import JobDetail from "@/pages/JobDetail";
import JobHistory from "@/pages/JobHistory";
import Register from "@/pages/Register";
import PrivyLogin from "@/pages/PrivyLogin";
import Chat from "@/pages/Chat";
import Swap from "@/pages/Swap";
import Withdraw from "@/pages/Withdraw";
import Unstake from "@/pages/Unstake";
import GetStarted from "@/pages/GetStarted";
import BuyerDashboard from "@/pages/BuyerDashboard";
import SellerDashboard from "@/pages/SellerDashboard";
import WalletSelector from "@/pages/WalletSelector";
import PostJob from "@/pages/PostJob";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/wallet-selector" component={WalletSelector} />
      <Route path="/get-started" component={GetStarted} />
      <Route path="/buyer-dashboard" component={BuyerDashboard} />
      <Route path="/seller-dashboard" component={SellerDashboard} />
      <Route path="/privy-login" component={PrivyLogin} />
      <Route path="/register" component={Register} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/jobs/create" component={PostJob} />
      <Route path="/jobs/:id" component={JobDetail} />
      <Route path="/history" component={JobHistory} />
      <Route path="/profile" component={Profile} />
      <Route path="/chat" component={Chat} />
      <Route path="/swap" component={Swap} />
      <Route path="/unstake" component={Unstake} />
      <Route path="/withdraw" component={Withdraw} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { pendingTransaction, confirmTransaction, rejectTransaction, isSigningTransaction } = useWallet();

  return (
    <div 
      className="min-h-screen font-sans antialiased"
      style={{
        backgroundColor: "#FFFFFF"
      }}
    >
      <Navbar />
      <Router />
      <Toaster />
      <TransactionConfirmation
        open={!!pendingTransaction}
        transaction={pendingTransaction}
        isLoading={isSigningTransaction}
        onConfirm={confirmTransaction}
        onCancel={rejectTransaction}
      />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WalletProvider>
        <PrivyWalletProvider>
          <TooltipProvider>
            <AppContent />
          </TooltipProvider>
        </PrivyWalletProvider>
      </WalletProvider>
    </QueryClientProvider>
  );
}

export default App;
