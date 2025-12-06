import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle2, Loader2, ArrowRight, Lock, Zap, DollarSign, TrendingUp, Send, ExternalLink } from 'lucide-react';
import { openExplorer } from '@/lib/explorer';

export type TransactionType = 'stake' | 'unstake' | 'swap' | 'transfer' | 'payment' | 'post_job' | 'accept_job' | 'complete_job' | 'fund_job' | 'release_payment';

export interface Transaction {
  type: TransactionType;
  from: string;
  to?: string;
  fromAmount: number;
  fromToken: string;
  toAmount?: number;
  toToken?: string;
  timestamp: string;
  network: string;
  gasFee?: number;
  jobId?: string;
  jobTitle?: string;
  txHash?: string;
}

interface TransactionConfirmationProps {
  open: boolean;
  transaction: Transaction | null;
  isLoading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const TOKEN_COLORS: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
  MOVE: { bg: 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900', border: 'border-blue-300 dark:border-blue-700', text: 'text-blue-600 dark:text-blue-400', gradient: 'from-blue-500 to-cyan-500' },
  USDC: { bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900', border: 'border-emerald-300 dark:border-emerald-700', text: 'text-emerald-600 dark:text-emerald-400', gradient: 'from-emerald-500 to-teal-500' },
  WEUSD: { bg: 'bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-950 dark:to-orange-900', border: 'border-amber-300 dark:border-amber-700', text: 'text-amber-600 dark:text-amber-500', gradient: 'from-amber-500 to-orange-500' },
};

const TRANSACTION_ICONS: Record<TransactionType, React.ReactNode> = {
  stake: <Zap className="w-6 h-6" />,
  unstake: <ArrowRight className="w-6 h-6" />,
  swap: <ArrowRight className="w-6 h-6" />,
  transfer: <Send className="w-6 h-6" />,
  payment: <DollarSign className="w-6 h-6" />,
  post_job: <Zap className="w-6 h-6" />,
  accept_job: <CheckCircle2 className="w-6 h-6" />,
  complete_job: <CheckCircle2 className="w-6 h-6" />,
  fund_job: <DollarSign className="w-6 h-6" />,
  release_payment: <TrendingUp className="w-6 h-6" />,
};

const TRANSACTION_COLORS: Record<TransactionType, { bg: string; border: string; text: string }> = {
  stake: { bg: 'bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900', border: 'border-purple-300 dark:border-purple-700', text: 'text-purple-600 dark:text-purple-400' },
  unstake: { bg: 'bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900', border: 'border-orange-300 dark:border-orange-700', text: 'text-orange-600 dark:text-orange-400' },
  swap: { bg: 'bg-gradient-to-br from-cyan-50 to-cyan-100 dark:from-cyan-950 dark:to-cyan-900', border: 'border-cyan-300 dark:border-cyan-700', text: 'text-cyan-600 dark:text-cyan-400' },
  transfer: { bg: 'bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900', border: 'border-blue-300 dark:border-blue-700', text: 'text-blue-600 dark:text-blue-400' },
  payment: { bg: 'bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900', border: 'border-green-300 dark:border-green-700', text: 'text-green-600 dark:text-green-400' },
  post_job: { bg: 'bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950 dark:to-indigo-900', border: 'border-indigo-300 dark:border-indigo-700', text: 'text-indigo-600 dark:text-indigo-400' },
  accept_job: { bg: 'bg-gradient-to-br from-teal-50 to-teal-100 dark:from-teal-950 dark:to-teal-900', border: 'border-teal-300 dark:border-teal-700', text: 'text-teal-600 dark:text-teal-400' },
  complete_job: { bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-950 dark:to-emerald-900', border: 'border-emerald-300 dark:border-emerald-700', text: 'text-emerald-600 dark:text-emerald-400' },
  fund_job: { bg: 'bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900', border: 'border-yellow-300 dark:border-yellow-700', text: 'text-yellow-600 dark:text-yellow-400' },
  release_payment: { bg: 'bg-gradient-to-br from-rose-50 to-rose-100 dark:from-rose-950 dark:to-rose-900', border: 'border-rose-300 dark:border-rose-700', text: 'text-rose-600 dark:text-rose-400' },
};

export function TransactionConfirmation({
  open,
  transaction,
  isLoading,
  onConfirm,
  onCancel,
}: TransactionConfirmationProps) {
  if (!transaction) return null;

  const getTransactionTitle = (type: TransactionType): string => {
    const titles: Record<TransactionType, string> = {
      stake: 'Confirm Staking',
      unstake: 'Confirm Unstaking',
      swap: 'Confirm Token Swap',
      transfer: 'Confirm Transfer',
      payment: 'Confirm Payment',
      post_job: 'Confirm Post Job',
      accept_job: 'Confirm Accept Job',
      complete_job: 'Confirm Mark Complete',
      fund_job: 'Confirm Fund Job',
      release_payment: 'Confirm Release Payment',
    };
    return titles[type];
  };

  const txTypeColors = TRANSACTION_COLORS[transaction.type];
  const fromTokenColors = TOKEN_COLORS[transaction.fromToken] || TOKEN_COLORS.MOVE;
  const toTokenColors = TOKEN_COLORS[transaction.toToken || 'MOVE'] || TOKEN_COLORS.MOVE;

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="max-w-sm border-2 border-border/50 shadow-2xl max-h-[85vh] overflow-y-auto">
        {/* Header with Type Badge */}
        <div className={`-mx-6 -mt-6 px-4 pt-4 pb-3 rounded-t-lg border-b-2 ${txTypeColors.bg} ${txTypeColors.border}`}>
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-2 rounded-lg ${txTypeColors.bg} border-2 ${txTypeColors.border}`}>
              <div className={`${txTypeColors.text} w-5 h-5`}>{TRANSACTION_ICONS[transaction.type]}</div>
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground">{getTransactionTitle(transaction.type)}</h2>
              <p className="text-xs text-muted-foreground">Confirm transaction details</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 mt-2">
          {/* Transaction Flow */}
          {transaction.type === 'swap' && (
            <div className="space-y-2">
              {/* From Amount */}
              <div className={`p-3 rounded-lg border-2 ${fromTokenColors.bg} ${fromTokenColors.border}`}>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold">→</span>
                  You Send
                </p>
                <div className={`text-xl font-bold ${fromTokenColors.text}`}>{transaction.fromAmount.toFixed(6)}</div>
                <div className={`text-xs font-semibold ${fromTokenColors.text}`}>{transaction.fromToken}</div>
              </div>

              {/* Arrow */}
              <div className="flex justify-center py-1">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary/20 to-cyan-500/20 border-2 border-primary/30 flex items-center justify-center">
                  <ArrowRight className="w-4 h-4 text-primary" />
                </div>
              </div>

              {/* To Amount */}
              {transaction.toAmount !== undefined && (
                <div className={`p-3 rounded-lg border-2 ${toTokenColors.bg} ${toTokenColors.border}`}>
                  <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-600">✓</span>
                    You Receive
                  </p>
                  <div className={`text-xl font-bold ${toTokenColors.text}`}>{transaction.toAmount.toFixed(6)}</div>
                  <div className={`text-xs font-semibold ${toTokenColors.text}`}>{transaction.toToken}</div>
                </div>
              )}
            </div>
          )}

          {(transaction.type === 'transfer' || transaction.type === 'payment') && (
            <div className={`p-3 rounded-lg border-2 ${fromTokenColors.bg} ${fromTokenColors.border}`}>
              <p className="text-xs text-muted-foreground mb-2">Transaction Amount</p>
              <div className="mb-3">
                <div className={`text-xl font-bold ${fromTokenColors.text}`}>{transaction.fromAmount.toFixed(6)}</div>
                <div className={`text-xs font-semibold ${fromTokenColors.text}`}>{transaction.fromToken}</div>
              </div>
              {transaction.to && (
                <>
                  <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent mb-2" />
                  <p className="text-xs text-muted-foreground mb-1">Sending To</p>
                  <code className={`text-xs font-mono px-2 py-1 rounded block bg-background border-2 ${fromTokenColors.border} truncate`}>
                    {transaction.to.slice(0, 15)}...{transaction.to.slice(-10)}
                  </code>
                </>
              )}
            </div>
          )}

          {(transaction.type === 'stake' || transaction.type === 'unstake') && (
            <div className={`p-3 rounded-lg border-2 ${fromTokenColors.bg} ${fromTokenColors.border}`}>
              <p className="text-xs text-muted-foreground mb-2 capitalize">{transaction.type} Amount</p>
              <div>
                <div className={`text-xl font-bold ${fromTokenColors.text}`}>{transaction.fromAmount.toFixed(6)}</div>
                <div className={`text-xs font-semibold ${fromTokenColors.text}`}>{transaction.fromToken}</div>
              </div>
            </div>
          )}

          {(transaction.type === 'post_job' || transaction.type === 'accept_job' || transaction.type === 'complete_job' || transaction.type === 'fund_job' || transaction.type === 'release_payment') && (
            <div className="space-y-2">
              {transaction.jobTitle && (
                <div className={`p-3 rounded-lg border-2 ${fromTokenColors.bg} ${fromTokenColors.border}`}>
                  <p className="text-xs text-muted-foreground mb-1">Job</p>
                  <p className="text-sm font-semibold">{transaction.jobTitle}</p>
                </div>
              )}
              {/* Job Amount in USDC */}
              <div className={`p-3 rounded-lg border-2 ${fromTokenColors.bg} ${fromTokenColors.border}`}>
                <p className="text-xs text-muted-foreground mb-1">Job Amount</p>
                <div className={`text-xl font-bold ${fromTokenColors.text}`}>{transaction.fromAmount.toFixed(2)}</div>
                <div className={`text-xs font-semibold ${fromTokenColors.text}`}>{transaction.fromToken}</div>
              </div>
            </div>
          )}

          {/* Transaction Details */}
          <div className="bg-muted/30 p-2.5 rounded-lg space-y-1.5 text-xs border border-border/50">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Network</span>
              <span className="font-semibold">{transaction.network}</span>
            </div>
            {transaction.gasFee !== undefined && (
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Gas</span>
                <span className="font-semibold">{transaction.gasFee.toFixed(6)} MOVE</span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Time</span>
              <span className="font-mono">{new Date(transaction.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30 p-2.5 rounded-lg border-2 border-blue-200 dark:border-blue-800 flex gap-2">
            <Lock className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-blue-900 dark:text-blue-100 leading-snug">
              Transactions are verified on Movement Network Bardock testnet
            </p>
          </div>

          {/* View on Explorer Button */}
          <button
            onClick={() => openExplorer(transaction.txHash ? "transaction" : "address", transaction.txHash || transaction.from)}
            className="w-full px-3 py-2 rounded-lg bg-cyan-50 border-2 border-cyan-200 hover:bg-cyan-100 transition text-xs font-semibold text-cyan-700 flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-3 h-3" />
            {transaction.txHash ? 'View Transaction on Explorer' : 'View Address on Explorer'}
          </button>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              className="flex-1 h-9 border-2 hover:bg-muted transition font-semibold text-sm"
              onClick={onCancel}
              disabled={isLoading}
              data-testid="button-reject-transaction"
            >
              Reject
            </Button>
            <Button
              className={`flex-1 h-9 bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-lg transition-all font-semibold text-white border-0 text-sm`}
              onClick={onConfirm}
              disabled={isLoading}
              data-testid="button-confirm-transaction"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-1 h-3 w-3 animate-spin" />
                  Signing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-1 h-3 w-3" />
                  Confirm
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
