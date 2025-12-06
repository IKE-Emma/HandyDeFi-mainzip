/**
 * Swap Service - Handles token swapping logic for All-Work DeFi
 * Supports MOVE, USDC, WEUSD on Movement Network Bardock testnet
 */

export type Token = 'MOVE' | 'USDC' | 'WEUSD';

interface SwapPair {
  from: Token;
  to: Token;
  fromAmount: number;
  toAmount: number;
  rate: number;
  slippage: number;
  minReceived: number;
  priceImpact: number;
}

interface TokenLiquidity {
  token: Token;
  liquidity: number;
  price: number;
}

// Mock liquidity pools for Movement Network Bardock testnet
const LIQUIDITY_POOLS: Record<Token, TokenLiquidity> = {
  MOVE: { token: 'MOVE', liquidity: 1000000, price: 1.0 },
  USDC: { token: 'USDC', liquidity: 1200000, price: 1.2 },
  WEUSD: { token: 'WEUSD', liquidity: 1150000, price: 1.15 },
};

/**
 * Calculates swap details including rate, slippage, and price impact
 * Using Constant Product Market Maker (CPMM) formula: x * y = k
 */
export function calculateSwap(
  fromToken: Token,
  toToken: Token,
  fromAmount: number,
  slippageTolerance: number = 0.5
): SwapPair {
  if (fromToken === toToken) {
    return {
      from: fromToken,
      to: toToken,
      fromAmount,
      toAmount: fromAmount,
      rate: 1,
      slippage: 0,
      minReceived: fromAmount,
      priceImpact: 0,
    };
  }

  const fromPool = LIQUIDITY_POOLS[fromToken];
  const toPool = LIQUIDITY_POOLS[toToken];

  // CPMM formula: x1 * y1 = x2 * y2
  // Calculate the output amount accounting for liquidity
  const k = fromPool.liquidity * toPool.liquidity;
  const newFromLiquidity = fromPool.liquidity + fromAmount;
  const newToLiquidity = k / newFromLiquidity;
  const toAmount = toPool.liquidity - newToLiquidity;

  // Calculate effective rate and price impact
  const spotRate = fromPool.price / toPool.price;
  const effectiveRate = toAmount / fromAmount;
  const priceImpact = ((spotRate - effectiveRate) / spotRate) * 100;

  // Calculate slippage and minimum received
  const slippageAmount = (toAmount * slippageTolerance) / 100;
  const minReceived = toAmount - slippageAmount;

  return {
    from: fromToken,
    to: toToken,
    fromAmount,
    toAmount: Math.round(toAmount * 1000000) / 1000000,
    rate: Math.round(effectiveRate * 1000000) / 1000000,
    slippage: slippageTolerance,
    minReceived: Math.round(minReceived * 1000000) / 1000000,
    priceImpact: Math.round(priceImpact * 100) / 100,
  };
}

/**
 * Get current spot price between two tokens
 */
export function getSpotPrice(fromToken: Token, toToken: Token): number {
  if (fromToken === toToken) return 1;

  const fromPool = LIQUIDITY_POOLS[fromToken];
  const toPool = LIQUIDITY_POOLS[toToken];

  return fromPool.price / toPool.price;
}

/**
 * Get all available token pairs
 */
export function getAvailablePairs(): Array<[Token, Token]> {
  const tokens: Token[] = ['MOVE', 'USDC', 'WEUSD'];
  const pairs: Array<[Token, Token]> = [];

  for (let i = 0; i < tokens.length; i++) {
    for (let j = 0; j < tokens.length; j++) {
      if (i !== j) {
        pairs.push([tokens[i], tokens[j]]);
      }
    }
  }

  return pairs;
}

/**
 * Get reverse swap calculation (from output amount to input amount)
 */
export function calculateReverseSwap(
  fromToken: Token,
  toToken: Token,
  toAmount: number,
  slippageTolerance: number = 0.5
): SwapPair {
  if (fromToken === toToken) {
    return {
      from: fromToken,
      to: toToken,
      fromAmount: toAmount,
      toAmount,
      rate: 1,
      slippage: 0,
      minReceived: toAmount,
      priceImpact: 0,
    };
  }

  const fromPool = LIQUIDITY_POOLS[fromToken];
  const toPool = LIQUIDITY_POOLS[toToken];

  // Reverse calculation: solve for input amount
  const k = fromPool.liquidity * toPool.liquidity;
  const newToLiquidity = toPool.liquidity - toAmount;
  const newFromLiquidity = k / newToLiquidity;
  const fromAmount = newFromLiquidity - fromPool.liquidity;

  // Calculate effective rate and price impact
  const spotRate = fromPool.price / toPool.price;
  const effectiveRate = toAmount / fromAmount;
  const priceImpact = ((spotRate - effectiveRate) / spotRate) * 100;

  // Calculate slippage and maximum input
  const slippageAmount = (fromAmount * slippageTolerance) / 100;
  const maxInput = fromAmount + slippageAmount;

  return {
    from: fromToken,
    to: toToken,
    fromAmount: Math.round(fromAmount * 1000000) / 1000000,
    toAmount,
    rate: Math.round(effectiveRate * 1000000) / 1000000,
    slippage: slippageTolerance,
    minReceived: maxInput,
    priceImpact: Math.round(priceImpact * 100) / 100,
  };
}

/**
 * Validate swap parameters
 */
export function validateSwap(
  fromToken: Token,
  toToken: Token,
  fromAmount: number,
  userBalance: number
): { valid: boolean; error?: string } {
  if (fromAmount <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' };
  }

  if (fromAmount > userBalance) {
    return {
      valid: false,
      error: `Insufficient balance. You have ${userBalance} but need ${fromAmount}`,
    };
  }

  if (fromToken === toToken) {
    return { valid: false, error: 'Cannot swap token for itself' };
  }

  if (!LIQUIDITY_POOLS[fromToken] || !LIQUIDITY_POOLS[toToken]) {
    return { valid: false, error: 'Invalid token pair' };
  }

  return { valid: true };
}

/**
 * Format swap details for display
 */
export function formatSwapDetails(swap: SwapPair): string {
  return `Swap ${swap.fromAmount} ${swap.from} → ${swap.toAmount} ${swap.to} (Rate: ${swap.rate}, Price Impact: ${swap.priceImpact}%)`;
}

/**
 * Get historical swap rates (mock data for now)
 */
export function getHistoricalRate(
  fromToken: Token,
  toToken: Token,
  minutesAgo: number
): number {
  // In production, fetch from blockchain or API
  // For now, return current rate with small variance
  const currentRate = getSpotPrice(fromToken, toToken);
  const variance = 0.02 * (minutesAgo / 60); // 2% variance per hour
  return currentRate * (1 + (Math.random() - 0.5) * variance);
}
