import { useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Send, Loader2, Wallet, Copy, Check, Zap, DollarSign, TrendingUp, ExternalLink } from 'lucide-react';
import { openExplorer } from '@/lib/explorer';

type Token = 'MOVE' | 'USDC' | 'WEUSD';

const TOKEN_COLORS: Record<Token, { bg: string; border: string; text: string; gradient: string }> = {
  MOVE: { bg: 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900', border: 'border-blue-300 dark:border-blue-700', text: 'text-blue-600 dark:text-blue-400', gradient: 'from-blue-500 to-cyan-500' },
  USDC: { bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900', border: 'border-emerald-300 dark:border-emerald-700', text: 'text-emerald-600 dark:text-emerald-400', gradient: 'from-emerald-500 to-teal-500' },
  WEUSD: { bg: 'bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-950 dark:to-orange-900', border: 'border-amber-300 dark:border-amber-700', text: 'text-amber-600 dark:text-amber-500', gradient: 'from-amber-500 to-orange-500' },
};

const TOKEN_ICONS: Record<Token, React.ReactNode> = {
  MOVE: <Zap className="w-6 h-6" />,
  USDC: <DollarSign className="w-6 h-6" />,
  WEUSD: <TrendingUp className="w-6 h-6" />,
};

export default function Withdraw() {
  const { isConnected, balance, usdc, weusd, address, withdraw } = useWallet();
  const [token, setToken] = useState<Token>('MOVE');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const { toast } = useToast();

  const tokenBalance = token === 'MOVE' ? balance : token === 'USDC' ? usdc : weusd;
  const amountNum = parseFloat(amount) || 0;
  const isValidAmount = amountNum > 0 && amountNum <= tokenBalance;
  const isValidRecipient = recipientAddress.trim().length > 0 && recipientAddress.startsWith('0x');

  const handleMax = () => {
    setAmount(tokenBalance.toFixed(2));
  };

  const handleCopyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    }
  };

  const handleWithdraw = async () => {
    if (!isValidAmount || !isValidRecipient) return;
    setIsWithdrawing(true);

    try {
      await withdraw(token, recipientAddress, amountNum);
      setAmount('');
      setRecipientAddress('');
    } catch (error) {
      console.error('Withdraw error:', error);
    } finally {
      setIsWithdrawing(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="container flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-8 rounded-full mb-6">
          <Wallet className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Connect Your Wallet</h1>
        <p className="text-muted-foreground max-w-md text-lg">
          Connect your wallet to start withdrawing tokens to other addresses
        </p>
      </div>
    );
  }

  const colors = TOKEN_COLORS[token];

  return (
    <div className="container max-w-3xl py-8 px-4">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary via-blue-500 to-cyan-500 bg-clip-text text-transparent">
          Withdraw Tokens
        </h1>
        <p className="text-lg text-muted-foreground">
          Transfer your tokens to another wallet on Movement Network Bardock Testnet
        </p>
        <button 
          onClick={() => openExplorer("address", address || "")}
          className="mt-3 text-sm text-cyan-600 hover:text-cyan-700 flex items-center gap-1"
        >
          <ExternalLink className="w-4 h-4" />
          View Your Address on Explorer
        </button>
      </div>

      {/* Main Card */}
      <Card className="border-2 border-border/50 bg-gradient-to-br from-background to-muted/30 shadow-lg">
        <CardContent className="p-8">
          <div className="space-y-8">
            {/* Step 1: Your Address */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">1</div>
                <Label className="text-base font-semibold">Your Wallet Address</Label>
              </div>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-cyan-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
                <div className="relative flex items-center gap-3 p-4 bg-muted/50 border-2 border-border/50 rounded-lg hover:border-primary/30 transition">
                  <Wallet className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <code className="text-sm font-mono flex-1 truncate text-foreground">{address?.slice(0, 10)}...{address?.slice(-8)}</code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopyAddress}
                    className="h-8 w-8 p-0 hover:bg-primary/20"
                    data-testid="button-copy-address"
                  >
                    {copiedAddress ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            {/* Step 2: Select Token */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">2</div>
                <Label className="text-base font-semibold">Select Token</Label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['MOVE', 'USDC', 'WEUSD'] as Token[]).map((t) => {
                  const bal = t === 'MOVE' ? balance : t === 'USDC' ? usdc : weusd;
                  const tColors = TOKEN_COLORS[t];
                  return (
                    <button
                      key={t}
                      onClick={() => setToken(t)}
                      className={`p-4 rounded-xl border-2 transition-all transform hover:scale-105 ${
                        token === t
                          ? `${tColors.bg} border-2 border-current ring-2 ring-current/20 shadow-lg`
                          : `${tColors.bg} border-2 border-transparent hover:border-current/30`
                      }`}
                      data-testid={`button-token-${t}`}
                    >
                      <div className={`flex flex-col items-center gap-2 ${tColors.text}`}>
                        {TOKEN_ICONS[t]}
                        <div>
                          <div className="text-sm font-bold">{t}</div>
                          <div className="text-xs font-semibold opacity-75">{bal.toFixed(1)}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            {/* Step 3: Recipient Address */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">3</div>
                <Label htmlFor="recipient" className="text-base font-semibold">Send To</Label>
              </div>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-cyan-500/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
                <Input
                  id="recipient"
                  type="text"
                  placeholder="Enter Movement Network address (0x...)"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  className="relative font-mono text-sm border-2 border-border/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 bg-background/50 hover:bg-background transition h-12"
                  data-testid="input-recipient-address"
                  disabled={isWithdrawing}
                />
              </div>
              {recipientAddress && !recipientAddress.startsWith('0x') && (
                <p className="text-xs text-destructive font-medium">⚠️ Address must start with 0x</p>
              )}
              {recipientAddress && recipientAddress.startsWith('0x') && (
                <p className="text-xs text-emerald-600 font-medium">✓ Valid address format</p>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            {/* Step 4: Amount */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">4</div>
                <Label className="text-base font-semibold">Amount</Label>
              </div>
              <div className="relative group">
                <div className={`absolute inset-0 bg-gradient-to-r ${colors.gradient} rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-300`} />
                <div className={`relative flex items-center gap-2 border-2 rounded-lg bg-background/50 hover:bg-background transition h-12 px-4 ${colors.border}`}>
                  <Input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="flex-1 font-mono text-lg border-0 bg-transparent focus:ring-0 focus:outline-none p-0"
                    data-testid="input-withdraw-amount"
                    disabled={isWithdrawing}
                    min="0"
                    step="0.01"
                  />
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${colors.bg} border-2 ${colors.border}`}>
                    <span className={`text-sm font-bold ${colors.text}`}>{token}</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span data-testid="text-available-balance" className="text-muted-foreground">
                  Available: <span className="font-semibold text-foreground">{tokenBalance.toFixed(2)} {token}</span>
                </span>
                <button
                  onClick={handleMax}
                  disabled={isWithdrawing}
                  className="px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-semibold transition disabled:opacity-50"
                  data-testid="button-max-amount"
                >
                  Max
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            {/* Summary */}
            <div className={`p-4 rounded-xl border-2 ${colors.bg} ${colors.border}`}>
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${colors.gradient}`} />
                Transaction Summary
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Amount:</span>
                  <span className={`font-semibold ${isValidAmount ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                    {amountNum.toFixed(6)} {token}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Network:</span>
                  <span className="font-semibold text-foreground">Movement Bardock</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">To:</span>
                  <span className="font-mono text-xs truncate text-foreground">
                    {recipientAddress ? `${recipientAddress.slice(0, 10)}...${recipientAddress.slice(-6)}` : 'Not set'}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                className="flex-1 h-12 border-2 hover:bg-muted transition"
                onClick={() => {
                  setAmount('');
                  setRecipientAddress('');
                }}
                disabled={isWithdrawing}
                data-testid="button-clear-form"
              >
                Clear
              </Button>
              <Button
                className={`flex-1 h-12 bg-gradient-to-r ${colors.gradient} hover:shadow-lg transition-all font-semibold text-white border-0`}
                onClick={handleWithdraw}
                disabled={!isValidAmount || !isValidRecipient || isWithdrawing}
                data-testid="button-withdraw"
              >
                {isWithdrawing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send {token}
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
