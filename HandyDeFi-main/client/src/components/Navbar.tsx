import { Link, useLocation } from "wouter";
import WalletButton from "./WalletButton";
import TechyWorkerIcon from "./TechyWorkerIcon";
import WalletModal from "./WalletModal";
import { Button } from "@/components/ui/button";
import { ChatBubbleLeftRightIcon, ArrowsRightLeftIcon, Bars3Icon, XMarkIcon, HomeIcon, BriefcaseIcon, ClockIcon, UserCircleIcon, ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useWallet } from "@/lib/use-wallet";

export default function Navbar() {
  const [location] = useLocation();
  const { isConnected } = useWallet();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);

  const navItems = [
    { name: "Home", path: "/", icon: HomeIcon },
    { name: "Jobs", path: "/jobs", icon: BriefcaseIcon },
    { name: "History", path: "/history", icon: ClockIcon },
    { name: "Swap", path: "/swap", icon: ArrowsRightLeftIcon },
    { name: "Unstake", path: "/unstake", icon: ArrowUpTrayIcon },
    { name: "Withdraw", path: "/withdraw", icon: ArrowUpTrayIcon },
    { name: "Messages", path: "/chat", icon: ChatBubbleLeftRightIcon },
    { name: "Profile", path: "/profile", icon: UserCircleIcon },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4">
        {/* Logo & Name */}
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity flex-shrink-0 group">
          <div className="hover:scale-110 transition-transform flex-shrink-0">
            <TechyWorkerIcon className="h-8 w-8" />
          </div>
          <div className="flex flex-col leading-none" style={{fontFamily: "'Playfair Display', serif"}}>
            <span className="font-black text-base md:text-lg" style={{letterSpacing: '0.5px'}}>
              All-Work
            </span>
            <span className="font-black text-base md:text-lg text-primary" style={{letterSpacing: '0.5px'}}>
              DeFi
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          {navItems.map((item) => (
            <Link key={item.path} href={item.path} className={cn(
              "text-sm font-medium transition-colors hover:text-primary flex items-center gap-1.5",
              location === item.path ? "text-primary" : "text-muted-foreground"
            )}>
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          ))}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {!isConnected && (
            <Button
              onClick={() => setWalletModalOpen(true)}
              variant="ghost"
              size="sm"
              className="text-xs md:text-sm hidden sm:flex"
              data-testid="button-sign-in-navbar"
            >
              Sign In
            </Button>
          )}
          <WalletButton />
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 hover:bg-accent rounded-md transition-colors"
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? (
              <XMarkIcon className="h-5 w-5" />
            ) : (
              <Bars3Icon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border/40 bg-background/95 backdrop-blur">
          <div className="container px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors hover:bg-accent",
                  location === item.path ? "text-primary bg-accent/50" : "text-muted-foreground"
                )}
                data-testid={`mobile-link-${item.name.toLowerCase()}`}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <WalletModal isOpen={walletModalOpen} onClose={() => setWalletModalOpen(false)} />
    </nav>
  );
}
