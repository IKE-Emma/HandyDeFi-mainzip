import { useWallet } from "@/lib/use-wallet";
import StakeMove from "@/components/StakeMove";
import CreateJob from "@/components/CreateJob";
import FundJob from "@/components/FundJob";
import AcceptJob from "@/components/AcceptJob";
import ConfirmJob from "@/components/ConfirmJob";
import EditProfileModal from "@/components/EditProfileModal";
import AchievementCanvas from "@/components/AchievementCanvas";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Wallet, Briefcase, User, Star, Settings, Copy, Check, Edit, Droplet, Trophy } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Profile() {
  const { isConnected, address, balance, stakedBalance, usdc, weusd, claimFaucetTokens } = useWallet();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [isClaimingFaucet, setIsClaimingFaucet] = useState(false);
  
  // Get email from Privy session
  const getEmail = () => {
    try {
      const session = JSON.parse(localStorage.getItem('privy_session') || '{}');
      return session.email || '';
    } catch {
      return '';
    }
  };

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast({
        title: "Address Copied!",
        description: `${address.slice(0, 6)}...${address.slice(-4)} copied to clipboard`,
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isConnected) {
    return (
      <div className="container flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-muted/50 p-8 rounded-full mb-6">
          <Wallet className="h-12 w-12 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-bold mb-2">Connect Your Wallet</h1>
        <p className="text-muted-foreground max-w-md mb-8">
          Please connect your wallet to access your profile, stake tokens, and manage your jobs.
        </p>
      </div>
    );
  }

  return (
    <div className="container px-4 py-8 max-w-screen-xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar Profile Info */}
        <div className="lg:col-span-4 space-y-6">
          <Card className="overflow-hidden border-border/60">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-secondary/20"></div>
            <CardHeader className="relative pt-0">
              <div className="absolute -top-12 left-6 border-4 border-background rounded-full">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${address}`} />
                  <AvatarFallback>ME</AvatarFallback>
                </Avatar>
              </div>
              <div className="pt-14 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 min-w-0 flex-1">
                    <CardTitle className="text-sm md:text-base font-mono truncate" title={address || ''}>
                      {address?.slice(0, 6)}...{address?.slice(-8)}
                    </CardTitle>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={copyAddress}
                      className="flex-shrink-0 h-6 w-6 p-0"
                      data-testid="button-copy-address-profile"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                  <Badge variant="outline" className="font-mono text-xs bg-primary/5 text-primary border-primary/20 flex-shrink-0 whitespace-nowrap">
                    Lv. 1
                  </Badge>
                </div>
                <CardDescription className="flex items-center gap-1">
                  <span className="inline-block h-2 w-2 rounded-full bg-green-500 flex-shrink-0"></span>
                  Connected
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsEditModalOpen(true)}
                className="absolute top-4 right-4"
                data-testid="button-edit-profile"
              >
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-muted/30 p-3 rounded-lg">
                  <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Reputation</div>
                  <div className="text-lg font-bold flex items-center justify-center gap-1">
                    4.9 <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                  </div>
                </div>
                <div className="bg-muted/30 p-3 rounded-lg">
                  <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Jobs Done</div>
                  <div className="text-lg font-bold">12</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Available MOVE</span>
                  <span className="font-mono font-medium text-green-600 dark:text-green-400" data-testid="text-profile-move">{balance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Staked MOVE</span>
                  <span className="font-mono font-medium text-yellow-600 dark:text-yellow-400" data-testid="text-profile-staked">{stakedBalance.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">USDC Balance</span>
                  <span className="font-mono font-medium text-blue-600 dark:text-blue-400" data-testid="text-profile-usdc">{usdc.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">WEUSD Balance</span>
                  <span className="font-mono font-medium text-yellow-600 dark:text-yellow-400" data-testid="text-profile-weusd">{weusd.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={async () => {
                  setIsClaimingFaucet(true);
                  await claimFaucetTokens();
                  setIsClaimingFaucet(false);
                }}
                disabled={isClaimingFaucet}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-lg text-white font-semibold mt-2"
                data-testid="button-claim-faucet"
              >
                <Droplet className="mr-2 h-4 w-4" />
                {isClaimingFaucet ? 'Opening Faucet...' : 'Claim Testnet Tokens'}
              </Button>
            </CardContent>
          </Card>

          {/* Staking Component */}
          <StakeMove />
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-8">
          <Tabs defaultValue="achievements" className="w-full">
            <TabsList className="w-full grid grid-cols-4 mb-6 h-12">
              <TabsTrigger value="achievements" className="text-sm sm:text-base">
                <Trophy className="mr-2 h-4 w-4" />
                Achievements
              </TabsTrigger>
              <TabsTrigger value="post-job" className="text-sm sm:text-base">
                <Briefcase className="mr-2 h-4 w-4" />
                Post a Job
              </TabsTrigger>
              <TabsTrigger value="my-jobs" className="text-sm sm:text-base">
                <User className="mr-2 h-4 w-4" />
                My Activity
              </TabsTrigger>
              <TabsTrigger value="operations" className="text-sm sm:text-base">
                <Settings className="mr-2 h-4 w-4" />
                Operations
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="achievements" className="mt-0">
              {address && <AchievementCanvas handymanId={address} />}
            </TabsContent>

            <TabsContent value="post-job" className="mt-0">
              <CreateJob />
            </TabsContent>
            
            <TabsContent value="my-jobs" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Active Contracts</CardTitle>
                  <CardDescription>Jobs you have posted or accepted.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No active jobs found.</p>
                    <Link href="/jobs">
                      <Button variant="link" className="mt-2 text-primary hover:text-primary/80" data-testid="button-browse-jobs-profile">
                        Browse Jobs
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="operations" className="mt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                   <Card className="bg-muted/20 border-dashed border-border">
                     <CardHeader className="pb-3">
                       <CardTitle className="text-base">Manual Contract Interactions</CardTitle>
                       <CardDescription>Directly interact with the Escrow Smart Contract by Job ID.</CardDescription>
                     </CardHeader>
                   </Card>
                </div>
                <FundJob />
                <AcceptJob />
                <ConfirmJob />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        userId={getEmail()}
        currentData={{
          email: getEmail(),
          phone: localStorage.getItem(`profile_${getEmail()}_phone`),
          location: localStorage.getItem(`profile_${getEmail()}_location`),
          role: localStorage.getItem(`profile_${getEmail()}_role`) || 'client'
        }}
        onSave={() => {
          const email = getEmail();
          setRefresh(prev => prev + 1);
        }}
      />
    </div>
  );
}
