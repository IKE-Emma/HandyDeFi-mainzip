import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Gift, TrendingUp } from "lucide-react";
import { useWallet } from "@/lib/use-wallet";

export default function StakingRewards() {
  const { isConnected, stakedBalance } = useWallet();
  
  if (!isConnected) return null;

  // Calculate pending rewards (12.5% APY)
  const dailyReward = (stakedBalance * 0.125) / 365;
  const pendingRewards = dailyReward * 7; // Approximate weekly rewards

  return (
    <Card className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border-yellow-500/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-yellow-700 dark:text-yellow-500">
          <Gift className="h-4 w-4" />
          Staking Rewards
        </CardTitle>
        <CardDescription>Earn yields on your staked $MOVE tokens.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Current APY</p>
            <p className="text-2xl font-bold font-mono text-yellow-600 dark:text-yellow-400">12.5%</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Pending Rewards</p>
            <div className="flex items-center gap-1 justify-end">
              <TrendingUp className="h-3 w-3 text-green-500" />
              <p className="text-lg font-bold font-mono" data-testid="text-pending-rewards">{pendingRewards.toFixed(2)} MOVE</p>
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-yellow-500/20 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Total Staked</span>
            <span className="font-mono font-semibold text-yellow-700 dark:text-yellow-400" data-testid="text-rewards-staked-total">{stakedBalance.toFixed(2)} MOVE</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Daily Earnings</span>
            <span className="font-mono font-semibold text-green-600 dark:text-green-400" data-testid="text-daily-earnings">{dailyReward.toFixed(4)} MOVE</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
