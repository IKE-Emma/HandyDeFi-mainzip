import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bell, CheckCircle, Coins, Briefcase } from "lucide-react";
import { useWallet } from "@/lib/use-wallet";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Notifications() {
  const { isConnected } = useWallet();
  
  if (!isConnected) return null;

  const notifications = [
    { id: 1, title: "Job #456 Funded", desc: "Client deposited 150 USDC to escrow.", time: "2m ago", icon: Coins, color: "text-yellow-500" },
    { id: 2, title: "New Job Match", desc: "A new plumbing job matches your skills.", time: "1h ago", icon: Briefcase, color: "text-blue-500" },
    { id: 3, title: "Job #123 Completed", desc: "Funds released to your wallet.", time: "3h ago", icon: CheckCircle, color: "text-green-500" },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Bell className="h-4 w-4" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px] pr-4">
          <div className="space-y-4">
            {notifications.map((note) => (
              <div key={note.id} className="flex gap-3 items-start pb-3 border-b border-border/50 last:border-0 last:pb-0">
                <div className={`mt-1 p-1.5 rounded-full bg-muted ${note.color.replace('text-', 'bg-')}/10`}>
                  <note.icon className={`h-3 w-3 ${note.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium leading-none">{note.title}</p>
                  <p className="text-xs text-muted-foreground mt-1">{note.desc}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 opacity-70">{note.time}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
