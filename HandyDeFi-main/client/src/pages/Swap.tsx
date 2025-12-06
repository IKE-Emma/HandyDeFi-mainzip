import { useState } from 'react';
import { useWallet } from '@/lib/use-wallet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowRightLeft, Loader2, Wallet, Zap, DollarSign, TrendingUp, ArrowDown, ExternalLink, AlertCircle } from 'lucide-react';
import { openExplorer } from '@/lib/explorer';
import { calculateSwap, getSpotPrice, validateSwap, type Token } from '@/lib/swap-service';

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

export default function Swap() {
  const { isConnected, balance, usdc, weusd, swap } = useWallet();
  const [fromToken, setFromToken] = useState<Token>('MOVE');
  const [toToken, setToToken] = useState<Token>('USDC');
  const [fromAmount, setFromAmount] = useState('');
  const [isSwapping, setIsSwapping] = useState(false);
  const [slippageTolerance, setSlippageTolerance] = useState(0.5);
  const { toast } = useToast();

  const fromBalance = fromToken === 'MOVE' ? balance : fromToken === 'USDC' ? usdc : weusd;
  
  const fromNum = parseFloat(fromAmount) || 0;
  const swapDetails = fromNum > 0 ? calculateSwap(fromToken, toToken, fromNum, slippageTolerance) : null;
  const spotPrice = getSpotPrice(fromToken, toToken);
  
  const validationResult = validateSwap(fromToken, toToken, fromNum, fromBalance);
  const isValidAmount = validationResult.valid && fromNum > 0;

  const handleSwapTokens = () => {
    const newFrom = toToken;
    const newTo = fromToken;
    setFromToken(newFrom);
    setToToken(newTo);
    setFromAmount('');
  };

  const handleMax = () => {
    setFromAmount(fromBalance.toFixed(2));
  };

  const handleSwap = async () => {
    if (!isValidAmount) return;
    setIsSwapping(true);

    try {
      await swap(fromToken, toToken, fromNum);
      setFromAmount('');
    } catch (error) {
      console.error('Swap error:', error);
    } finally {
      setIsSwapping(false);
    }
  };

  if (!isConnected) {
    return (
      <div className="container flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-8 rounded-full mb-6">
          <Wallet className="h-16 w-16 text-primary" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Connect Your Wallet</h1>
        <p className="text-lg text-muted-foreground max-w-md">
          Connect your wallet to start swapping tokens
        </p>
      </div>
    );
  }

  const fromColors = TOKEN_COLORS[fromToken];
  const toColors = TOKEN_COLORS[toToken];

  return (
    <div className="container max-w-3xl py-8 px-4">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-primary via-blue-500 to-cyan-500 bg-clip-text text-transparent">
          Token Swap
        </h1>
        <p className="text-lg text-muted-foreground">
          Exchange tokens instantly at the best rates on Movement Network Bardock Testnet
        </p>
        <button 
          onClick={() => openExplorer("address", "")}
          className="mt-3 text-sm text-cyan-600 hover:text-cyan-700 flex items-center gap-1"
        >
          <ExternalLink className="w-4 h-4" />
          View Testnet Explorer
        </button>
      </div>

      <Card className="border-2 border-border/50 bg-gradient-to-br from-background to-muted/30 shadow-lg overflow-hidden">
        <CardContent className="p-8">
          <div className="space-y-6">
            {/* From Token Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">1</div>
                <Label className="text-base font-semibold">Send</Label>
              </div>
              
              {/* Token Selection Cards */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {(['MOVE', 'USDC', 'WEUSD'] as Token[]).map((t) => {
                  const bal = t === 'MOVE' ? balance : t === 'USDC' ? usdc : weusd;
                  const tColors = TOKEN_COLORS[t];
                  return (
                    <button
                      key={t}
                      onClick={() => {
                        if (t !== toToken) setFromToken(t);
                        setFromAmount('');
                      }}
                      className={`p-3 rounded-lg border-2 transition-all transform hover:scale-105 text-center ${
                        fromToken === t
                          ? `${tColors.bg} border-current ring-2 ring-current/20 shadow-lg`
                          : `${tColors.bg} border-transparent hover:border-current/30`
                      }`}
                      data-testid={`button-from-token-${t}`}
                    >
                      <div className={`flex flex-col items-center gap-1 ${tColors.text}`}>
                        <div className="text-sm font-bold">{t}</div>
                        <div className="text-xs font-semibold opacity-75">{bal.toFixed(1)}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* From Amount Input */}
              <div className="relative group">
                <div className={`absolute inset-0 bg-gradient-to-r ${fromColors.gradient} rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-300`} />
                <div className={`relative flex items-center gap-2 border-2 rounded-lg bg-background/50 hover:bg-background transition h-14 px-4 ${fromColors.border}`}>
                  <Input
                    type="number"
                    value={fromAmount}
                    onChange={(e) => setFromAmount(e.target.value)}
                    placeholder="0.00"
                    className="flex-1 font-mono text-lg border-0 bg-transparent focus:ring-0 focus:outline-none p-0"
                    data-testid="input-swap-from"
                    disabled={isSwapping}
                    min="0"
                    step="0.01"
                  />
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${fromColors.bg} border-2 ${fromColors.border}`}>
                    <span className={`text-sm font-bold ${fromColors.text}`}>{fromToken}</span>
                  </div>
                </div>
              </div>

              {/* Validation Error */}
              {!validationResult.valid && fromNum > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border-2 border-red-200 text-sm">
                  <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                  <span className="text-red-700 font-semibold">{validationResult.error}</span>
                </div>
              )}

              {/* Balance and Max */}
              <div className="flex justify-between items-center text-xs">
                <span data-testid="text-from-balance" className="text-muted-foreground">
                  Available: <span className="font-semibold text-foreground">{fromBalance.toFixed(2)} {fromToken}</span>
                </span>
                <button
                  onClick={handleMax}
                  disabled={isSwapping}
                  className="px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-semibold transition disabled:opacity-50"
                  data-testid="button-max-swap"
                >
                  Max
                </button>
              </div>
            </div>

            {/* Swap Reverse Button */}
            <div className="flex justify-center py-2">
              <button
                onClick={handleSwapTokens}
                className="group relative p-3 rounded-full bg-gradient-to-r from-primary/20 to-cyan-500/20 border-2 border-primary/30 hover:border-primary/50 hover:shadow-lg transition-all hover:scale-110"
                data-testid="button-swap-reverse"
              >
                <ArrowDown className="w-5 h-5 text-primary group-hover:rotate-180 transition-transform duration-300" />
              </button>
            </div>

            {/* To Token Section */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">2</div>
                <Label className="text-base font-semibold">Receive</Label>
              </div>

              {/* Token Selection Cards */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {(['MOVE', 'USDC', 'WEUSD'] as Token[]).map((t) => {
                  const tColors = TOKEN_COLORS[t];
                  return (
                    <button
                      key={t}
                      onClick={() => {
                        if (t !== fromToken) setToToken(t);
                      }}
                      className={`p-3 rounded-lg border-2 transition-all transform hover:scale-105 text-center ${
                        toToken === t
                          ? `${tColors.bg} border-current ring-2 ring-current/20 shadow-lg`
                          : `${tColors.bg} border-transparent hover:border-current/30`
                      }`}
                      disabled={t === fromToken}
                      data-testid={`button-to-token-${t}`}
                    >
                      <div className={`flex flex-col items-center gap-1 ${tColors.text}`}>
                        <div className="text-sm font-bold">{t}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* To Amount Display */}
              <div className="relative group">
                <div className={`absolute inset-0 bg-gradient-to-r ${toColors.gradient} rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-300`} />
                <div className={`relative flex items-center gap-2 border-2 rounded-lg bg-background/50 h-14 px-4 ${toColors.border}`}>
                  <Input
                    type="number"
                    value={swapDetails ? swapDetails.minReceived.toFixed(6) : '0.00'}
                    readOnly
                    placeholder="0.00"
                    className="flex-1 font-mono text-lg border-0 bg-transparent focus:ring-0 focus:outline-none p-0 cursor-not-allowed"
                    data-testid="input-swap-to"
                  />
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${toColors.bg} border-2 ${toColors.border}`}>
                    <span className={`text-sm font-bold ${toColors.text}`}>{toToken}</span>
                  </div>
                </div>
              </div>

              {/* Slippage and Details */}
              {swapDetails && (
                <div className="space-y-3 p-4 rounded-lg bg-muted/30 border-2 border-border/50">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Exchange Rate</p>
                      <p className="font-bold text-foreground">1 {fromToken} = {swapDetails.rate.toFixed(6)} {toToken}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Price Impact</p>
                      <p className={`font-bold ${swapDetails.priceImpact < 1 ? 'text-green-600' : swapDetails.priceImpact < 5 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {swapDetails.priceImpact.toFixed(2)}%
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-border pt-2">
                    <label className="text-xs text-muted-foreground block mb-2">Slippage Tolerance: {slippageTolerance}%</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="5" 
                      step="0.1" 
                      value={slippageTolerance}
                      onChange={(e) => setSlippageTolerance(parseFloat(e.target.value))}
                      className="w-full"
                      data-testid="slider-slippage"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Minimum received: {swapDetails.minReceived.toFixed(6)} {toToken}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Exchange Rate & Summary */}
            {swapDetails && fromNum > 0 && (
              <div className="space-y-4 pt-2">
                <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
                
                <div className={`p-4 rounded-xl border-2 bg-gradient-to-br ${toColors.bg} ${toColors.border}`}>
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${toColors.gradient}`} />
                    Swap Details
                  </h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">You're sending</span>
                      <span className="font-semibold text-foreground">{swapDetails.fromAmount.toFixed(6)} {fromToken}</span>
                    </div>
                    <div className="border-t border-current/20 pt-2 flex justify-between items-center">
                      <span className="text-muted-foreground font-medium">You'll receive (minimum)</span>
                      <span className={`font-bold text-base ${toColors.text}`} data-testid="text-receive-amount">
                        {swapDetails.minReceived.toFixed(6)} {toToken}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="pt-2">
              <Button
                onClick={handleSwap}
                disabled={isSwapping || !isValidAmount}
                className={`w-full h-12 bg-gradient-to-r from-primary to-cyan-500 hover:shadow-lg transition-all font-semibold text-white border-0`}
                data-testid="button-execute-swap"
              >
                {isSwapping ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Swapping...
                  </>
                ) : !isValidAmount ? (
                  'Enter amount to swap'
                ) : (
                  <>
                    <ArrowRightLeft className="mr-2 h-4 w-4" />
                    Swap {fromAmount ? `${fromAmount} ${fromToken}` : 'Tokens'}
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
