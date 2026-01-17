// Polygon mainnet
export const POLYGON_RPC_URL = 'https://polygon-rpc.com';
export const POLYGON_CHAIN_ID = 137;

// Polymarket contracts on Polygon
export const POLYMARKET_EXCHANGE_ADDRESS = '0x4bFb41d5B3570DeFd03C39a9A4D8dE6Bd8B8982E';
export const POLYMARKET_CTF_EXCHANGE = '0x4D97DCd97eC945f40cF65F87097ACe5EA0476045';
export const POLYMARKET_NEGRISKMOCK_ADAPTER = '0xd91E80cF2E7be2e162c6513ceD06f1dD0dA35296';
export const USDC_ADDRESS = '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174';

// Événements Polymarket
export const POLYMARKET_EVENTS = {
  ORDER_FILLED: 'OrderFilled',
  ORDER_MATCHED: 'OrderMatched',
  TRADE: 'Trade',
};

// Paramètres par défaut
export const DEFAULT_SETTINGS: {
  enabled: boolean;
  copyPercentage: number;
  minAmount: string;
  maxAmount: string;
  delayMs: number;
  slippageTolerance: number;
} = {
  enabled: true,
  copyPercentage: 100,
  minAmount: '1',
  maxAmount: '1000',
  delayMs: 1000,
  slippageTolerance: 2,
};
