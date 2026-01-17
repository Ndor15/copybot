export interface WalletToWatch {
  address: string;
  nickname?: string;
  enabled: boolean;
  addedAt: number;
}

export interface TradeEvent {
  id: string;
  walletAddress: string;
  txHash: string;
  timestamp: number;
  market: string;
  outcome: string;
  amount: string;
  side: 'BUY' | 'SELL';
  price?: string;
  status: 'DETECTED' | 'COPYING' | 'COMPLETED' | 'FAILED';
  error?: string;
}

export interface CopySettings {
  enabled: boolean;
  copyPercentage: number; // Pourcentage du montant à copier (0-100)
  minAmount: string; // Montant minimum en USDC
  maxAmount: string; // Montant maximum en USDC
  delayMs: number; // Délai avant de copier (en ms)
  slippageTolerance: number; // Tolérance au slippage (0-100)
}

export interface PolymarketOrder {
  market: string;
  outcome: string;
  side: 'BUY' | 'SELL';
  amount: string;
  price?: string;
}
